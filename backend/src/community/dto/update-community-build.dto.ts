import { PartialType } from '@nestjs/mapped-types';
import { CreateCommunityBuildDto } from './create-community-build.dto';

export class UpdateCommunityBuildDto extends PartialType(
  CreateCommunityBuildDto,
) {}
