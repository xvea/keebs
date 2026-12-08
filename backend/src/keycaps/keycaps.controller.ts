import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { CreateKeycapDto } from './dto/create-keycap.dto';
import { UpdateKeycapDto } from './dto/update-keycap.dto';
import { KeycapsService } from './keycaps.service';

@Controller('keycaps')
export class KeycapsController {
  constructor(private readonly keycapsService: KeycapsService) {}

  @Post()
  create(@Body() createKeycapDto: CreateKeycapDto) {
    return this.keycapsService.create(createKeycapDto);
  }

  @Get()
  findAll() {
    return this.keycapsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.keycapsService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateKeycapDto: UpdateKeycapDto) {
    return this.keycapsService.update(id, updateKeycapDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.keycapsService.remove(id);
  }
}
