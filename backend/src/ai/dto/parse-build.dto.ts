import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class ParseBuildDto {
  @IsString()
  @MinLength(5, { message: 'Deskripsi build minimal 5 karakter.' })
  @MaxLength(1000, { message: 'Deskripsi build maksimal 1000 karakter.' })
  prompt: string;
}

export class AskAiDto {
  @IsString()
  @MinLength(2, { message: 'Pertanyaan atau instruksi minimal 2 karakter.' })
  @MaxLength(1000, { message: 'Input maksimal 1000 karakter.' })
  prompt: string;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  page?: string;
}
