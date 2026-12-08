import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { CommunityService } from './community.service';
import { CreateCommunityBuildDto } from './dto/create-community-build.dto';
import { UpdateCommunityBuildDto } from './dto/update-community-build.dto';

@Controller('community')
export class CommunityController {
  constructor(private readonly communityService: CommunityService) {}

  @Post()
  create(@Body() createCommunityBuildDto: CreateCommunityBuildDto) {
    return this.communityService.create(createCommunityBuildDto);
  }

  @Get()
  findAll() {
    return this.communityService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.communityService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateCommunityBuildDto: UpdateCommunityBuildDto,
  ) {
    return this.communityService.update(id, updateCommunityBuildDto);
  }

  @Patch(':id/like')
  like(@Param('id') id: string) {
    return this.communityService.like(id);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.communityService.remove(id);
  }
}
