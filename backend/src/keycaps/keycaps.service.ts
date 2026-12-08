import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateKeycapDto } from './dto/create-keycap.dto';
import { UpdateKeycapDto } from './dto/update-keycap.dto';

@Injectable()
export class KeycapsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createKeycapDto: CreateKeycapDto) {
    const duplicate = await this.prisma.keycap.findFirst({
      where: {
        name: {
          equals: createKeycapDto.name.trim(),
          mode: 'insensitive',
        },
      },
    });

    if (duplicate) {
      throw new ConflictException(
        `Keycap set with name "${createKeycapDto.name}" already exists.`,
      );
    }

    try {
      return await this.prisma.keycap.create({
        data: {
          name: createKeycapDto.name.trim(),
          profile: createKeycapDto.profile,
          material: createKeycapDto.material,
          kitting: createKeycapDto.kitting,
          isMounted: createKeycapDto.isMounted,
          price: createKeycapDto.price,
          notes: createKeycapDto.notes ?? null,
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          `Keycap set with name "${createKeycapDto.name}" already exists.`,
        );
      }
      throw error;
    }
  }

  async findAll() {
    return this.prisma.keycap.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const item = await this.prisma.keycap.findUnique({
      where: { id },
    });

    if (!item) {
      throw new NotFoundException(`Keycap set with ID "${id}" not found.`);
    }

    return item;
  }

  async update(id: string, updateKeycapDto: UpdateKeycapDto) {
    await this.findOne(id);

    if (updateKeycapDto.name) {
      const duplicate = await this.prisma.keycap.findFirst({
        where: {
          id: { not: id },
          name: {
            equals: updateKeycapDto.name.trim(),
            mode: 'insensitive',
          },
        },
      });

      if (duplicate) {
        throw new ConflictException(
          `Keycap set with name "${updateKeycapDto.name}" already exists.`,
        );
      }
    }

    try {
      return await this.prisma.keycap.update({
        where: { id },
        data: {
          ...updateKeycapDto,
          ...(updateKeycapDto.name
            ? { name: updateKeycapDto.name.trim() }
            : {}),
        },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new ConflictException(
            `Keycap set with name "${updateKeycapDto.name}" already exists.`,
          );
        }
        if (error.code === 'P2025') {
          throw new NotFoundException(`Keycap set with ID "${id}" not found.`);
        }
      }
      throw error;
    }
  }

  async remove(id: string): Promise<{ message: string; id: string }> {
    try {
      await this.prisma.keycap.delete({
        where: { id },
      });

      return {
        message: `Keycap set "${id}" has been deleted.`,
        id,
      };
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException(`Keycap set with ID "${id}" not found.`);
      }
      throw error;
    }
  }
}
