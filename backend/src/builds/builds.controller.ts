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
import { BuildsService } from './builds.service';
import { CreateBuildDto } from './dto/create-build.dto';
import { UpdateBuildDto } from './dto/update-build.dto';

@Controller('builds')
@UseGuards(JwtAuthGuard)
export class BuildsController {
  constructor(private readonly buildsService: BuildsService) {}

  @Post()
  create(
    @Request() req: { user: { id: string } },
    @Body() createBuildDto: CreateBuildDto,
  ) {
    return this.buildsService.create(req.user.id, createBuildDto);
  }

  @Get()
  findAll(@Request() req: { user: { id: string } }) {
    return this.buildsService.findAll(req.user.id);
  }

  @Get('stats')
  getStats(@Request() req: { user: { id: string } }) {
    return this.buildsService.getStats(req.user.id);
  }

  @Get(':id')
  findOne(
    @Request() req: { user: { id: string } },
    @Param('id') id: string,
  ) {
    return this.buildsService.findOne(req.user.id, id);
  }

  @Patch(':id')
  update(
    @Request() req: { user: { id: string } },
    @Param('id') id: string,
    @Body() updateBuildDto: UpdateBuildDto,
  ) {
    return this.buildsService.update(req.user.id, id, updateBuildDto);
  }

  @Delete(':id')
  remove(
    @Request() req: { user: { id: string } },
    @Param('id') id: string,
  ) {
    return this.buildsService.remove(req.user.id, id);
  }
}
