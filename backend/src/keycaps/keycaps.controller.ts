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
import { CreateKeycapDto } from './dto/create-keycap.dto';
import { UpdateKeycapDto } from './dto/update-keycap.dto';
import { KeycapsService } from './keycaps.service';

@Controller('keycaps')
@UseGuards(JwtAuthGuard)
export class KeycapsController {
  constructor(private readonly keycapsService: KeycapsService) {}

  @Post()
  create(
    @Request() req: { user: { id: string } },
    @Body() createKeycapDto: CreateKeycapDto,
  ) {
    return this.keycapsService.create(req.user.id, createKeycapDto);
  }

  @Get()
  findAll(@Request() req: { user: { id: string } }) {
    return this.keycapsService.findAll(req.user.id);
  }

  @Get(':id')
  findOne(
    @Request() req: { user: { id: string } },
    @Param('id') id: string,
  ) {
    return this.keycapsService.findOne(req.user.id, id);
  }

  @Patch(':id')
  update(
    @Request() req: { user: { id: string } },
    @Param('id') id: string,
    @Body() updateKeycapDto: UpdateKeycapDto,
  ) {
    return this.keycapsService.update(req.user.id, id, updateKeycapDto);
  }

  @Delete(':id')
  remove(
    @Request() req: { user: { id: string } },
    @Param('id') id: string,
  ) {
    return this.keycapsService.remove(req.user.id, id);
  }
}
