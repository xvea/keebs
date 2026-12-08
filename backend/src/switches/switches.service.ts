import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSwitchDto } from './dto/create-switch.dto';
import { UpdateSwitchDto } from './dto/update-switch.dto';

@Injectable()
export class SwitchesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createSwitchDto: CreateSwitchDto) {
    const duplicate = await this.prisma.switch.findFirst({
      where: {
        name: {
          equals: createSwitchDto.name.trim(),
          mode: 'insensitive',
        },
      },
    });

    if (duplicate) {
      throw new ConflictException(
        `Switch with name "${createSwitchDto.name}" already exists.`,
      );
    }

    try {
      return await this.prisma.switch.create({
        data: {
          name: createSwitchDto.name.trim(),
          manufacturer: createSwitchDto.manufacturer,
          type: createSwitchDto.type,
          springWeight: createSwitchDto.springWeight,
          quantity: createSwitchDto.quantity,
          isLubed: createSwitchDto.isLubed,
          price: createSwitchDto.price,
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          `Switch with name "${createSwitchDto.name}" already exists.`,
        );
      }
      throw error;
    }
  }

  async findAll() {
    return this.prisma.switch.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const item = await this.prisma.switch.findUnique({
      where: { id },
    });

    if (!item) {
      throw new NotFoundException(`Switch with ID "${id}" not found.`);
    }

    return item;
  }

  async update(id: string, updateSwitchDto: UpdateSwitchDto) {
    await this.findOne(id);

    if (updateSwitchDto.name) {
      const duplicate = await this.prisma.switch.findFirst({
        where: {
          id: { not: id },
          name: {
            equals: updateSwitchDto.name.trim(),
            mode: 'insensitive',
          },
        },
      });

      if (duplicate) {
        throw new ConflictException(
          `Switch with name "${updateSwitchDto.name}" already exists.`,
        );
      }
    }

    try {
      return await this.prisma.switch.update({
        where: { id },
        data: {
          ...updateSwitchDto,
          ...(updateSwitchDto.name
            ? { name: updateSwitchDto.name.trim() }
            : {}),
        },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new ConflictException(
            `Switch with name "${updateSwitchDto.name}" already exists.`,
          );
        }
        if (error.code === 'P2025') {
          throw new NotFoundException(`Switch with ID "${id}" not found.`);
        }
      }
      throw error;
    }
  }

  async remove(id: string): Promise<{ message: string; id: string }> {
    try {
      await this.prisma.switch.delete({
        where: { id },
      });

      return {
        message: `Switch "${id}" has been deleted.`,
        id,
      };
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException(`Switch with ID "${id}" not found.`);
      }
      throw error;
    }
  }
}
