import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBuildDto } from './dto/create-build.dto';
import { UpdateBuildDto } from './dto/update-build.dto';

@Injectable()
export class BuildsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, createBuildDto: CreateBuildDto) {
    const duplicate = await this.prisma.build.findFirst({
      where: {
        userId,
        buildName: {
          equals: createBuildDto.buildName.trim(),
          mode: 'insensitive',
        },
      },
    });

    if (duplicate) {
      throw new ConflictException(
        `Build with name "${createBuildDto.buildName}" already exists.`,
      );
    }

    try {
      return await this.prisma.build.create({
        data: {
          buildName: createBuildDto.buildName.trim(),
          baseKit: createBuildDto.baseKit,
          layoutSize: createBuildDto.layoutSize,
          mountingStyle: createBuildDto.mountingStyle,
          switchModel: createBuildDto.switchModel,
          switchType: createBuildDto.switchType,
          keycapSet: createBuildDto.keycapSet,
          soundProfile: createBuildDto.soundProfile,
          estimatedCost: createBuildDto.estimatedCost,
          isFavorite: createBuildDto.isFavorite ?? false,
          isPublic: createBuildDto.isPublic ?? false,
          tags: createBuildDto.tags ?? [],
          userId,
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          `Build with name "${createBuildDto.buildName}" already exists.`,
        );
      }
      throw error;
    }
  }

  async findAll(userId: string) {
    return this.prisma.build.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getStats(userId: string) {
    const [aggregate, favoriteCount, bySwitchType, byMountingStyle] =
      await Promise.all([
        this.prisma.build.aggregate({
          where: { userId },
          _count: { _all: true },
          _sum: { estimatedCost: true },
          _avg: { estimatedCost: true },
        }),
        this.prisma.build.count({
          where: { userId, isFavorite: true },
        }),
        this.prisma.build.groupBy({
          by: ['switchType'],
          where: { userId },
          _count: { _all: true },
          _sum: { estimatedCost: true },
        }),
        this.prisma.build.groupBy({
          by: ['mountingStyle'],
          where: { userId },
          _count: { _all: true },
        }),
      ]);

    return {
      totalBuilds: aggregate._count._all,
      favoriteBuilds: favoriteCount,
      totalEstimatedCost: aggregate._sum.estimatedCost ?? 0,
      averageEstimatedCost: Math.round(aggregate._avg.estimatedCost ?? 0),
      bySwitchType: bySwitchType.map((item) => ({
        switchType: item.switchType,
        count: item._count._all,
        totalEstimatedCost: item._sum.estimatedCost ?? 0,
      })),
      byMountingStyle: byMountingStyle.map((item) => ({
        mountingStyle: item.mountingStyle,
        count: item._count._all,
      })),
    };
  }

  async findOne(userId: string, id: string) {
    const build = await this.prisma.build.findFirst({
      where: { id, userId },
    });

    if (!build) {
      throw new NotFoundException(`Keyboard build with ID "${id}" not found.`);
    }

    return build;
  }

  async update(userId: string, id: string, updateBuildDto: UpdateBuildDto) {
    await this.findOne(userId, id);

    if (updateBuildDto.buildName) {
      const duplicate = await this.prisma.build.findFirst({
        where: {
          userId,
          id: { not: id },
          buildName: {
            equals: updateBuildDto.buildName.trim(),
            mode: 'insensitive',
          },
        },
      });

      if (duplicate) {
        throw new ConflictException(
          `Build with name "${updateBuildDto.buildName}" already exists.`,
        );
      }
    }

    try {
      return await this.prisma.build.update({
        where: { id },
        data: {
          ...updateBuildDto,
          ...(updateBuildDto.buildName
            ? { buildName: updateBuildDto.buildName.trim() }
            : {}),
        },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new ConflictException(
            `Build with name "${updateBuildDto.buildName}" already exists.`,
          );
        }
        if (error.code === 'P2025') {
          throw new NotFoundException(
            `Keyboard build with ID "${id}" not found.`,
          );
        }
      }
      throw error;
    }
  }

  async remove(
    userId: string,
    id: string,
  ): Promise<{ message: string; id: string }> {
    await this.findOne(userId, id);

    try {
      await this.prisma.build.delete({
        where: { id },
      });

      return {
        message: `Keyboard build "${id}" has been deleted.`,
        id,
      };
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException(
          `Keyboard build with ID "${id}" not found.`,
        );
      }
      throw error;
    }
  }
}
