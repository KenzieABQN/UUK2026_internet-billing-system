import { Controller, Get, Post, Body, Patch, Param, Delete, UseInterceptors, UploadedFile, Req, UseGuards } from '@nestjs/common';
import { PaymentsService } from './payments.service.js';
import { CreatePaymentDto } from './dto/create-payment.dto.js';
import { UpdatePaymentDto } from './dto/update-payment.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { FileInterceptor } from '@nestjs/platform-express';
import { Types } from '@prisma/client/runtime/client';
import { Role } from '../generated/prisma/browser.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { VerifyPaymentDto } from './dto/verify-payment.dto.js';
import { verify } from 'crypto';

@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.CUSTOMER)
  @UseInterceptors(FileInterceptor(`file`))
  create(
    @Body() createPaymentDto: CreatePaymentDto,
    @Req() req: any,
    @UploadedFile() paymentProof: Express.Multer.File
  ) {
    const userId = req.user.userId
    return this.paymentsService.create(userId, createPaymentDto, paymentProof);
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  findPendingPayment() {
    return this.paymentsService.findPendingPayments();
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  findOne(@Param('id') id: string) {
    return this.paymentsService.findOne(id);
  }

  @Patch('verify')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  verifyPayment(@Req() req: any, @Body() verifyPaymentDto: VerifyPaymentDto) {
    const userId = req.user.userId
    return this.paymentsService.verifyPayment(userId, verifyPaymentDto)
  }
}
