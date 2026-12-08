import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateServiceProviderDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsInt()
  @IsPositive()
  speed: number;

  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  pricePerMonth: number;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
