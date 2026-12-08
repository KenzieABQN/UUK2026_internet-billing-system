import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateServiceProviderDto } from './dto/create-service-provider.dto.js';
import { UpdateServiceProviderDto } from './dto/update-service-provider.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class ServiceProviderService {
  constructor(private readonly prisma: PrismaService) {}
  async create(createServiceProviderDto: CreateServiceProviderDto) {
    const { name, description, speed, pricePerMonth, isActive } =
      createServiceProviderDto;
    const serviceProvider = await this.prisma.serviceProvider.create({
      data: {
        name,
        description,
        speed,
        pricePerMonth,
        isActive,
      },
    });

    return {
      success: true,
      message: `New Service Provider created successfully`,
      data: serviceProvider,
    };
  }

  async findAll() {
    const serviceProviders = await this.prisma.serviceProvider.findMany();
    return {
      success: true,
      message: `Service Providers retrieved succesfully`,
      data: serviceProviders,
    };
  }

  async findOne(id: string) {
    const serviceProvider = await this.prisma.serviceProvider.findFirst({
      where: { id },
    });

    if (!serviceProvider) {
      throw new NotFoundException(`Service Provider not found`);
    }

    return {
      success: true,
      message: `Service Provider retrieved successfully`,
      data: serviceProvider,
    };
  }

  async update(id: string, updateServiceProviderDto: UpdateServiceProviderDto) {
    const { name, description, speed, pricePerMonth, isActive } =
      updateServiceProviderDto;
    const selectedServiceProvider = await this.prisma.serviceProvider.findFirst(
      {
        where: { id },
      },
    );

    if (!selectedServiceProvider) {
      throw new NotFoundException(`Service provider not found`);
    }

    const serviceProvider = await this.prisma.serviceProvider.update({
      where: { id },
      data: {
        name,
        description,
        speed,
        pricePerMonth,
        isActive,
      },
    });

    return {
      success: true,
      message: `Service Provider with ID ${id} has been updated`,
      data: serviceProvider,
    };
  }

  async remove(id: string) {
    const selectedServiceProvider = await this.prisma.serviceProvider.findFirst(
      {
        where: { id },
      },
    );

    if (!selectedServiceProvider) {
      throw new NotFoundException(`Service provider not found`);
    }

    const serviceProvider = await this.prisma.serviceProvider.delete({
      where: { id },
    });

    return {
      success: true,
      message: `Service Provider with ID ${id} has been removed`,
    };
  }
}
