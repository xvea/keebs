import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCommunityBuildDto } from './dto/create-community-build.dto';
import { UpdateCommunityBuildDto } from './dto/update-community-build.dto';

@Injectable()
export class CommunityService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createCommunityBuildDto: CreateCommunityBuildDto) {
    const duplicate = await this.prisma.communityBuild.findFirst({
      where: {
        author: {
          equals: createCommunityBuildDto.author.trim(),
          mode: 'insensitive',
        },
        buildName: {
          equals: createCommunityBuildDto.buildName.trim(),
          mode: 'insensitive',
        },
      },
    });

    if (duplicate) {
      throw new ConflictException(
        `Author "${createCommunityBuildDto.author}" already published "${createCommunityBuildDto.buildName}".`,
      );
    }

    try {
      return await this.prisma.communityBuild.create({
        data: {
          buildName: createCommunityBuildDto.buildName.trim(),
          author: createCommunityBuildDto.author.trim(),
          baseKit: createCommunityBuildDto.baseKit,
          layoutSize: createCommunityBuildDto.layoutSize,
          mounting: createCommunityBuildDto.mounting,
          switchModel: createCommunityBuildDto.switchModel,
          keycapSet: createCommunityBuildDto.keycapSet,
          soundProfile: createCommunityBuildDto.soundProfile,
          estimatedCost: createCommunityBuildDto.estimatedCost,
          likes: 0,
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          `Author "${createCommunityBuildDto.author}" already published "${createCommunityBuildDto.buildName}".`,
        );
      }
      throw error;
    }
  }

  async findAll() {
    return this.prisma.communityBuild.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const item = await this.prisma.communityBuild.findUnique({
      where: { id },
    });

    if (!item) {
      throw new NotFoundException(
        `Community build with ID "${id}" not found.`,
      );
    }

    return item;
  }

  async update(id: string, updateCommunityBuildDto: UpdateCommunityBuildDto) {
    const existing = await this.findOne(id);

    const nextAuthor = (updateCommunityBuildDto.author ?? existing.author).trim();
    const nextBuildName = (
      updateCommunityBuildDto.buildName ?? existing.buildName
    ).trim();

    const duplicate = await this.prisma.communityBuild.findFirst({
      where: {
        id: { not: id },
        author: {
          equals: nextAuthor,
          mode: 'insensitive',
        },
        buildName: {
          equals: nextBuildName,
          mode: 'insensitive',
        },
      },
    });

    if (duplicate) {
      throw new ConflictException(
        `Author "${nextAuthor}" already published "${nextBuildName}".`,
      );
    }

    try {
      return await this.prisma.communityBuild.update({
        where: { id },
        data: {
          ...updateCommunityBuildDto,
          ...(updateCommunityBuildDto.author
            ? { author: updateCommunityBuildDto.author.trim() }
            : {}),
          ...(updateCommunityBuildDto.buildName
            ? { buildName: updateCommunityBuildDto.buildName.trim() }
            : {}),
        },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new ConflictException(
            `Author "${nextAuthor}" already published "${nextBuildName}".`,
          );
        }
        if (error.code === 'P2025') {
          throw new NotFoundException(
            `Community build with ID "${id}" not found.`,
          );
        }
      }
      throw error;
    }
  }

  async like(id: string) {
    try {
      return await this.prisma.communityBuild.update({
        where: { id },
        data: {
          likes: {
            increment: 1,
          },
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException(
          `Community build with ID "${id}" not found.`,
        );
      }
      throw error;
    }
  }

  async remove(id: string): Promise<{ message: string; id: string }> {
    try {
      await this.prisma.communityBuild.delete({
        where: { id },
      });

      return {
        message: `Community build "${id}" has been deleted.`,
        id,
      };
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException(
          `Community build with ID "${id}" not found.`,
        );
      }
      throw error;
    }
  }
}
