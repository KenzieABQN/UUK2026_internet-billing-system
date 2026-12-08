import { Module } from '@nestjs/common';
import { PaymentsService } from './payments.service.js';
import { PaymentsController } from './payments.controller.js';
import { SupabaseStorageModule } from '../supabase-storage/supabase-storage.module.js';

@Module({
  imports: [SupabaseStorageModule],
  controllers: [PaymentsController],
  providers: [PaymentsService],
})
export class PaymentsModule {}
