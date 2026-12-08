import {
  IsBoolean,
  IsIn,
  IsInt,
  IsNumber,
  IsString,
  Min,
  MinLength,
} from 'class-validator';

export class CreateSwitchDto {
  @IsString()
  @MinLength(2)
  name: string;

  @IsString()
  @MinLength(2)
  manufacturer: string;

  @IsIn(['Linear', 'Tactile', 'Clicky'])
  type: 'Linear' | 'Tactile' | 'Clicky';

  @IsInt()
  @Min(1)
  springWeight: number;

  @IsInt()
  @Min(1)
  quantity: number;

  @IsBoolean()
  isLubed: boolean;

  @IsNumber()
  @Min(0)
  price: number;
}
