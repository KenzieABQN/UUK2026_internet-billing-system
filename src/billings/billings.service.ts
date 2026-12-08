import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateBillingDto } from './dto/create-billing.dto.js';
import { UpdateBillingDto } from './dto/update-billing.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class BillingsService {
  constructor(private readonly prisma: PrismaService) {}
  async create(createBillingDto: CreateBillingDto) {
    const { subscriptionId, periodMonth, periodYear, amount, dueDate } =
      createBillingDto;
    const subscription = await this.prisma.subscription.findUnique({
      where: { id: createBillingDto.subscriptionId },
    });

    if (!subscription) {
      throw new NotFoundException(`Subscription not found`);
    }

    if (subscription.status !== `ACTIVE`) {
      throw new BadRequestException();
    }
    const activeBilling = await this.prisma.billing.findFirst({
      where: {
        subscriptionId: createBillingDto.subscriptionId,
        periodMonth: createBillingDto.periodMonth,
        periodYear: createBillingDto.periodYear,
      },
    });

    if (activeBilling) {
      throw new ConflictException(
        `Billing for this subscription already exists`,
      );
    }

    const billing = await this.prisma.billing.create({
      data: {
        subscriptionId,
        periodMonth,
        periodYear,
        amount,
        dueDate,
      },
    });

    return {
      success: true,
      message: `Billing created successfully`,
      data: billing,
    };
  }

  async findAll() {
    const billings = await this.prisma.billing.findMany({
      include: {
        subscription: true,
      },
    });

    return {
      success: true,
      message: `Billings retrieved successfully`,
      data: billings,
    };
  }

  async findOne(id: string) {
    const billing = await this.prisma.billing.findFirst({
      where: { id },
    });

    return {
      message: `Billing retrieved successfully`,
      data: billing,
    };
  }

  async findMyBillings(userId: string) {
    const billings = await this.prisma.billing.findMany({
      where:  { subscription: {userId} },
      include: {
        subscription: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return {
      success: true,
      message: `Billings retrieved successfully`,
      data: billings,
    };
  }

  async update(id: string, updateBillingDto: UpdateBillingDto) {
    const { periodMonth, periodYear, amount, dueDate } = updateBillingDto;
    const selectedBilling = await this.prisma.billing.findFirst({
      where: { id },
    });

    if (!selectedBilling) {
      throw new NotFoundException();
    }

    await this.prisma.billing.update({
      where: { id },
      data: {
        periodMonth,
        periodYear,
        amount,
        dueDate,
      },
    });
    return {
      message: `Billing with ID ${id} updated successfully`,
    };
  }

  async remove(id: string) {
    const selectedBilling = await this.prisma.billing.findFirst({
      where: { id },
    });

    if (!selectedBilling) {
      throw new NotFoundException();
    }

    await this.prisma.billing.delete({
      where: { id },
    });

    return {
      message: `Billing with ID ${id} removed successfully`,
    };
  }
}
