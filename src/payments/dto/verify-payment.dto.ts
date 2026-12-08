import { IsEnum, IsIn, IsNotEmpty, IsUUID } from "class-validator";

export class VerifyPaymentDto {
    @IsUUID()
    @IsNotEmpty()
    paymentId: string

    @IsIn([`APPROVED`, `REJECTED`])
    status: `APPROVED` | `REJECTED`
}