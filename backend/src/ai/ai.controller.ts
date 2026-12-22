import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AiService } from './ai.service';
import { AskAiDto, ParseBuildDto } from './dto/parse-build.dto';

@Controller('ai')
@UseGuards(JwtAuthGuard)
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('parse-build')
  @Throttle({ default: { limit: 15, ttl: 60000 } })
  parseBuild(@Body() dto: ParseBuildDto) {
    return this.aiService.parseBuild(dto.prompt);
  }

  @Post('ask')
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  ask(@Body() dto: AskAiDto) {
    return this.aiService.askAssistant(dto.prompt, dto.page);
  }
}
