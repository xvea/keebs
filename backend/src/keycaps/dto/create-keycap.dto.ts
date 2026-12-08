import {
  IsBoolean,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  MinLength,
} from 'class-validator';

export class CreateKeycapDto {
  @IsString()
  @MinLength(2)
  name: string;

  @IsIn(['Cherry', 'OEM', 'SA', 'MT3', 'XDA'])
  profile: 'Cherry' | 'OEM' | 'SA' | 'MT3' | 'XDA';

  @IsIn(['ABS Double-Shot', 'PBT Double-Shot', 'PBT Dye-Sub'])
  material: 'ABS Double-Shot' | 'PBT Double-Shot' | 'PBT Dye-Sub';

  @IsString()
  @MinLength(2)
  kitting: string;

  @IsBoolean()
  isMounted: boolean;

  @IsNumber()
  @Min(0)
  price: number;

  @IsOptional()
  @IsString()
  notes?: string;
}
