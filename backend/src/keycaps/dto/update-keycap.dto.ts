import { PartialType } from '@nestjs/mapped-types';
import { CreateKeycapDto } from './create-keycap.dto';

export class UpdateKeycapDto extends PartialType(CreateKeycapDto) {}
