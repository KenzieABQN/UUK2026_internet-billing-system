import { IsNotEmpty, IsOptional, IsString, IsUUID } from "class-validator";

export class CreatePaymentDto {
    @IsUUID()
    @IsNotEmpty()
    billingId: string
}
