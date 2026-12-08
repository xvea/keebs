import { IsIn, IsNumber, IsString, Min, MinLength } from 'class-validator';

export class CreateCommunityBuildDto {
  @IsString()
  @MinLength(3)
  buildName: string;

  @IsString()
  @MinLength(2)
  author: string;

  @IsString()
  @MinLength(3)
  baseKit: string;

  @IsIn(['60%', '65%', '75%', 'TKL', 'Full-size'])
  layoutSize: '60%' | '65%' | '75%' | 'TKL' | 'Full-size';

  @IsString()
  @MinLength(2)
  mounting: string;

  @IsString()
  @MinLength(2)
  switchModel: string;

  @IsString()
  @MinLength(2)
  keycapSet: string;

  @IsIn(['Thocky', 'Creamy', 'Clacky', 'Silent'])
  soundProfile: 'Thocky' | 'Creamy' | 'Clacky' | 'Silent';

  @IsNumber()
  @Min(0)
  estimatedCost: number;
}
