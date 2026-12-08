import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreatePaymentDto } from './dto/create-payment.dto.js';
import { UpdatePaymentDto } from './dto/update-payment.dto.js';
import { SupabaseStorageService } from '../supabase-storage/supabase-storage.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { VerifyPaymentDto } from './dto/verify-payment.dto.js';

@Injectable()
export class PaymentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: SupabaseStorageService,
  ) {}
  fileFilter(file: Express.Multer.File) {
    const MAX_FILE_SIZE = 2 * 1024 * 1024;
    const ALLOWED_TYPE = ['image/png', 'image/jpg', 'image/jpeg'];

    if (file.size > MAX_FILE_SIZE) {
      throw new BadRequestException(`File size too big`);
    }

    if (!ALLOWED_TYPE.includes(file.mimetype)) {
      throw new BadRequestException();
    }
  }

  async create(
    userId: string,
    createPaymentDto: CreatePaymentDto,
    file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException(`Payment proof is required`);
    }

    let imagePath: string;

    this.fileFilter(file);
    const { billingId } = createPaymentDto;

    const billing = await this.prisma.billing.findUnique({
      where: { id: createPaymentDto.billingId },
      include: { subscription: true },
    });

    if (!billing) {
      throw new NotFoundException('Billing not found');
    }
    if (billing.subscription.userId !== userId) {
      throw new ForbiddenException('You can only pay your own billings');
    }
    if (billing.status !== 'UNPAID') {
      throw new BadRequestException(
        'Billing is already paid or awaiting verification',
      );
    }

    const fileName = `${new Date().getTime()}-${file.originalname}`;
    imagePath = `/payments/${fileName}`;
    await this.storage.uploadFile(file, imagePath);

    const payment = await this.prisma.payment.upsert({
      where: { billingId },
      create: {
        billingId,
        paymentProof: imagePath,
        status: 'PENDING',
      },
      update: {
        paymentProof: imagePath,
        status: 'PENDING',
        verifiedBy: null,
        verifiedAt: null,
      },
    });
    await this.prisma.billing.update({
      where: { id: billingId },
      data: { status: `WAITING_VERIFICATION` },
    });

    return {
      success: true,
      message: `Payment successful`,
      data: payment,
    };
  }

  async findPendingPayments() {
    const pendingPayments = await this.prisma.payment.findMany({
      where: { billing: { status: `WAITING_VERIFICATION` } },
      include: {
        billing: true
      },
      orderBy: { createdAt: `asc` },
    });

    return {
      success: true,
      message: `Pending payments retrieved successfully`,
      data: pendingPayments,
    };
  }

  async findOne(id: string) {
    const payment = await this.prisma.payment.findUnique({
      where: { id },
      include: {
        billing: true,
        subscription: true,
        serviceProvider: true,
        user: { omit: { password: true } },
      },
    });

    if (!payment) {
      throw new NotFoundException(`Payment not found`);
    }

    return {
      success: true,
      message: `Payment details retrieved successfully`,
      data: payment,
    };
  }

  async verifyPayment(adminId: string, verifyPaymentDto: VerifyPaymentDto) {
    const payment = await this.prisma.payment.findUnique({
      where: { id: verifyPaymentDto.paymentId },
    });

    if (!payment) {
      throw new NotFoundException(`Payment not found`);
    }

    if (payment.status !== `PENDING`) {
      throw new BadRequestException(`This payment has already been proccessed`);
    }

    const verdict = verifyPaymentDto.status === `APPROVED` ? `PAID` : `UNPAID`;

    const processedPayment = await this.prisma.payment.update({
      where: { id: verifyPaymentDto.paymentId },
      data: {
        status: verifyPaymentDto.status,
        verifiedAt: new Date(),
        verifiedBy: adminId,
      },
    });
    await this.prisma.billing.update({
      where: { id: payment.billingId },
      data: {
        status: verdict,
      },
    });

    return {
      success: true,
      message: `Payment proccessed successfully`,
      data: processedPayment,
    };
  }
}
