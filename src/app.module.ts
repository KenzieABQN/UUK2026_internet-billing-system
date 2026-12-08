import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module.js';
import { BcryptModule } from './bcrypt/bcrypt.module.js';
import { ServiceProviderModule } from './service-provider/service-provider.module.js';
import { SubscriptionsModule } from './subscriptions/subscriptions.module.js';
import { BillingsModule } from './billings/billings.module.js';
import { SupabaseStorageModule } from './supabase-storage/supabase-storage.module.js';
import { PaymentsModule } from './payments/payments.module.js';

@Module({
  imports: [ConfigModule.forRoot({isGlobal: true}), PrismaModule, AuthModule, BcryptModule, ServiceProviderModule, SubscriptionsModule, BillingsModule, SupabaseStorageModule, PaymentsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
