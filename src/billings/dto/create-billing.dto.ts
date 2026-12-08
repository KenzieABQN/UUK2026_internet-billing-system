import { IsDateString, IsInt, IsNotEmpty, IsNumber, IsUUID } from "class-validator";

export class CreateBillingDto {
    @IsUUID()
    @IsNotEmpty()
    subscriptionId: string

    @IsInt()
    @IsNotEmpty()
    periodMonth: number

    @IsInt()
    @IsNotEmpty()
    periodYear: number

    @IsNumber({maxDecimalPlaces: 2})
    @IsNotEmpty()
    amount: number

    @IsDateString()
    @IsNotEmpty()
    dueDate: string
}
