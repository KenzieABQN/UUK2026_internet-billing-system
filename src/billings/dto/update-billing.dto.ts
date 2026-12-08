import { PartialType } from '@nestjs/mapped-types';
import { CreateBillingDto } from './create-billing.dto.js';
import { IsDateString, IsInt, IsNumber, IsOptional, IsUUID } from 'class-validator';

export class UpdateBillingDto extends PartialType(CreateBillingDto) {
    @IsInt()
    @IsOptional()
    periodMonth?: number

    @IsInt()
    @IsOptional()
    periodYear?: number

    @IsNumber({maxDecimalPlaces: 2})
    @IsOptional()
    amount?: number

    @IsDateString()
    @IsOptional()
    dueDate?: string
}
