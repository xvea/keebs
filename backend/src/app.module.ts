import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { BuildsModule } from './builds/builds.module';
import { CommunityModule } from './community/community.module';
import { KeycapsModule } from './keycaps/keycaps.module';
import { PrismaModule } from './prisma/prisma.module';
import { SwitchesModule } from './switches/switches.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      expandVariables: true,
    }),
    PrismaModule,
    BuildsModule,
    SwitchesModule,
    KeycapsModule,
    CommunityModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
