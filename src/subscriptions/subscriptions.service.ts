import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateSubscriptionDto } from './dto/create-subscription.dto.js';
import { UpdateSubscriptionDto } from './dto/update-subscription.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { SubscriptionStatus } from '../generated/prisma/browser.js';

@Injectable()
export class SubscriptionsService {
  constructor(private readonly prisma: PrismaService) {}

  // register for internet service
  async create(userId: string, createSubscriptionDto: CreateSubscriptionDto) {
    const provider = await this.prisma.serviceProvider.findUnique({
      where: { id: createSubscriptionDto.serviceProviderId },
    });

    if (!provider) {
      throw new NotFoundException(`Service Provider not found`);
    }

    if (!provider.isActive) {
      throw new BadRequestException(`This Service Provider is inactive`);
    }
    const activeSubscription = await this.prisma.subscription.findFirst({
      where: {
        userId,
        serviceProviderId: createSubscriptionDto.serviceProviderId,
        status: SubscriptionStatus.ACTIVE,
      },
    });

    if (activeSubscription) {
      throw new ConflictException(`Existing subscription still active`);
    }
    const subscription = await this.prisma.subscription.create({
      data: {
        userId: userId,
        serviceProviderId: createSubscriptionDto.serviceProviderId,
      },
      include: {
        serviceProvider: true,
        user: true,
      },
    });

    return {
      success: true,
      message: `Subscription registered successfully`,
      data: subscription,
    };
  }

  async findMySubscriptions(userId: string) {
    const subscriptions = await this.prisma.subscription.findMany({
      where: { userId },
      include: {
        serviceProvider: true,
        billings: true,
        user: true,
      },
      orderBy: { registeredAt: 'desc' },
    });

    return {
      success: true,
      message: `Subscriptions retrieved successfully`,
      data: subscriptions,
    };
  }
  async findAll() {
    const subscriptions = await this.prisma.subscription.findMany({
      include: {
        user: {
          omit: { password: true },
        },
        serviceProvider: true,
      },
      orderBy: { registeredAt: 'desc' },
    });

    return {
      success: true,
      message: `Subscriptions retrieved successfully`,
      data: subscriptions,
    };
  }
}
