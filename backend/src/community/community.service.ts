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

  async create(
    userId: string,
    createCommunityBuildDto: CreateCommunityBuildDto,
  ) {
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
          userId,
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
    const [communityBuilds, publicBuilds] = await Promise.all([
      this.prisma.communityBuild.findMany({
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.build.findMany({
        where: { isPublic: true },
        include: {
          user: {
            select: { name: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    const mappedPublicBuilds = publicBuilds.map((b) => ({
      id: b.id,
      buildName: b.buildName,
      author: b.user.name,
      baseKit: b.baseKit,
      layoutSize: b.layoutSize,
      mounting: b.mountingStyle,
      switchModel: b.switchModel,
      keycapSet: b.keycapSet,
      soundProfile: b.soundProfile,
      estimatedCost: b.estimatedCost,
      likes: b.likes,
      createdAt: b.createdAt,
      updatedAt: b.updatedAt,
      source: 'build' as const,
    }));

    const mappedCommunityBuilds = communityBuilds.map((c) => ({
      ...c,
      source: 'community' as const,
    }));

    return [...mappedPublicBuilds, ...mappedCommunityBuilds].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  }

  async findOne(id: string) {
    const item = await this.prisma.communityBuild.findUnique({
      where: { id },
    });

    if (item) {
      return item;
    }

    const publicBuild = await this.prisma.build.findFirst({
      where: { id, isPublic: true },
      include: { user: { select: { name: true } } },
    });

    if (publicBuild) {
      return {
        id: publicBuild.id,
        buildName: publicBuild.buildName,
        author: publicBuild.user.name,
        baseKit: publicBuild.baseKit,
        layoutSize: publicBuild.layoutSize,
        mounting: publicBuild.mountingStyle,
        switchModel: publicBuild.switchModel,
        keycapSet: publicBuild.keycapSet,
        soundProfile: publicBuild.soundProfile,
        estimatedCost: publicBuild.estimatedCost,
        likes: publicBuild.likes,
        createdAt: publicBuild.createdAt,
        updatedAt: publicBuild.updatedAt,
      };
    }

    throw new NotFoundException(`Community build with ID "${id}" not found.`);
  }

  async update(id: string, updateCommunityBuildDto: UpdateCommunityBuildDto) {
    const existing = await this.prisma.communityBuild.findUnique({
      where: { id },
    });
    if (!existing) {
      throw new NotFoundException(`Community build with ID "${id}" not found.`);
    }

    const nextAuthor = (
      updateCommunityBuildDto.author ?? existing.author
    ).trim();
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
    const communityItem = await this.prisma.communityBuild.findUnique({
      where: { id },
    });

    if (communityItem) {
      return this.prisma.communityBuild.update({
        where: { id },
        data: { likes: { increment: 1 } },
      });
    }

    const publicBuild = await this.prisma.build.findFirst({
      where: { id, isPublic: true },
    });

    if (publicBuild) {
      const updated = await this.prisma.build.update({
        where: { id },
        data: { likes: { increment: 1 } },
        include: { user: { select: { name: true } } },
      });
      return {
        id: updated.id,
        buildName: updated.buildName,
        author: updated.user.name,
        baseKit: updated.baseKit,
        layoutSize: updated.layoutSize,
        mounting: updated.mountingStyle,
        switchModel: updated.switchModel,
        keycapSet: updated.keycapSet,
        soundProfile: updated.soundProfile,
        estimatedCost: updated.estimatedCost,
        likes: updated.likes,
        createdAt: updated.createdAt,
        updatedAt: updated.updatedAt,
      };
    }

    throw new NotFoundException(`Community build with ID "${id}" not found.`);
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
