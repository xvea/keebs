import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CommunityService } from './community.service';
import { CreateCommunityBuildDto } from './dto/create-community-build.dto';
import { UpdateCommunityBuildDto } from './dto/update-community-build.dto';

@Controller('community')
export class CommunityController {
  constructor(private readonly communityService: CommunityService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  create(
    @Request() req: { user: { id: string; name: string } },
    @Body() createCommunityBuildDto: CreateCommunityBuildDto,
  ) {
    return this.communityService.create(req.user.id, createCommunityBuildDto);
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
  @UseGuards(JwtAuthGuard)
  update(
    @Param('id') id: string,
    @Body() updateCommunityBuildDto: UpdateCommunityBuildDto,
  ) {
    return this.communityService.update(id, updateCommunityBuildDto);
  }

  @Patch(':id/like')
  @UseGuards(JwtAuthGuard)
  like(@Param('id') id: string) {
    return this.communityService.like(id);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  remove(@Param('id') id: string) {
    return this.communityService.remove(id);
  }
}
