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
import { CreateSwitchDto } from './dto/create-switch.dto';
import { UpdateSwitchDto } from './dto/update-switch.dto';
import { SwitchesService } from './switches.service';

@Controller('switches')
@UseGuards(JwtAuthGuard)
export class SwitchesController {
  constructor(private readonly switchesService: SwitchesService) {}

  @Post()
  create(
    @Request() req: { user: { id: string } },
    @Body() createSwitchDto: CreateSwitchDto,
  ) {
    return this.switchesService.create(req.user.id, createSwitchDto);
  }

  @Get()
  findAll(@Request() req: { user: { id: string } }) {
    return this.switchesService.findAll(req.user.id);
  }

  @Get(':id')
  findOne(
    @Request() req: { user: { id: string } },
    @Param('id') id: string,
  ) {
    return this.switchesService.findOne(req.user.id, id);
  }

  @Patch(':id')
  update(
    @Request() req: { user: { id: string } },
    @Param('id') id: string,
    @Body() updateSwitchDto: UpdateSwitchDto,
  ) {
    return this.switchesService.update(req.user.id, id, updateSwitchDto);
  }

  @Delete(':id')
  remove(
    @Request() req: { user: { id: string } },
    @Param('id') id: string,
  ) {
    return this.switchesService.remove(req.user.id, id);
  }
}
