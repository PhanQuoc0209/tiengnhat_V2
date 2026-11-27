import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { LearningService } from './learning.service';
import { JwtAuthGuard, OptionalJwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/roles.decorator';
import { User, JLPTCode, ProgressStatus } from '@prisma/client';
import { UpdateLessonProgressDto } from './dto/learning.dto';

@Controller('learning')
export class LearningController {
  constructor(private readonly learningService: LearningService) {}

  // VOCABULARY
  @UseGuards(OptionalJwtAuthGuard)
  @Get('vocabulary')
  async getVocabulary(
    @CurrentUser() user: User | null,
    @Query('level') level: JLPTCode = JLPTCode.N5,
    @Query('search') search?: string,
  ) {
    return this.learningService.getVocabulary(level, undefined, search, user);
  }

  @UseGuards(JwtAuthGuard)
  @Get('vocabulary/my')
  async getMyVocabulary(
    @CurrentUser() user: User,
    @Query('level') level: JLPTCode = JLPTCode.N5,
    @Query('search') search?: string,
  ) {
    return this.learningService.getVocabulary(level, user.id, search);
  }

  @UseGuards(JwtAuthGuard)
  @Post('vocabulary/status')
  async updateVocabularyStatus(
    @CurrentUser() user: User,
    @Body() body: { vocabularyId: string; action: 'AGAIN' | 'HARD' | 'GOOD' },
  ) {
    return this.learningService.updateVocabularyStatus(
      user.id,
      body.vocabularyId,
      body.action,
    );
  }

  // KANJI
  @UseGuards(OptionalJwtAuthGuard)
  @Get('kanji')
  async getKanji(
    @CurrentUser() user: User | null,
    @Query('level') level: JLPTCode = JLPTCode.N5,
    @Query('search') search?: string,
  ) {
    return this.learningService.getKanji(level, search, user);
  }

  // GRAMMAR
  @UseGuards(OptionalJwtAuthGuard)
  @Get('grammar')
  async getGrammar(
    @CurrentUser() user: User | null,
    @Query('level') level: JLPTCode = JLPTCode.N5,
    @Query('search') search?: string,
  ) {
    return this.learningService.getGrammar(level, search, user);
  }

  // READING
  @UseGuards(OptionalJwtAuthGuard)
  @Get('reading')
  async getReading(
    @CurrentUser() user: User | null,
    @Query('level') level: JLPTCode = JLPTCode.N5,
  ) {
    return this.learningService.getReading(level, user);
  }

  // LISTENING
  @UseGuards(OptionalJwtAuthGuard)
  @Get('listening')
  async getListening(
    @CurrentUser() user: User | null,
    @Query('level') level: JLPTCode = JLPTCode.N5,
  ) {
    return this.learningService.getListening(level, user);
  }

  // DICTATION
  @UseGuards(OptionalJwtAuthGuard)
  @Get('dictation')
  async getDictation(
    @CurrentUser() user: User | null,
    @Query('level') level: JLPTCode = JLPTCode.N5,
  ) {
    return this.learningService.getDictation(level, user);
  }

  @UseGuards(JwtAuthGuard)
  @Post('dictation/submit')
  async submitDictation(
    @CurrentUser() user: User,
    @Body()
    body: {
      exerciseId: string;
      questionId: string;
      userInput: string;
    },
  ) {
    return this.learningService.submitDictation(
      user.id,
      body.exerciseId,
      body.questionId,
      body.userInput,
    );
  }

  // PROGRESS
  @UseGuards(JwtAuthGuard)
  @Post('progress/lesson')
  async updateLessonProgress(
    @CurrentUser() user: User,
    @Body() dto: UpdateLessonProgressDto,
  ) {
    return this.learningService.updateLessonProgress(
      user.id,
      dto.lessonId,
      dto.status,
      dto.progressPercent,
      user,
    );
  }

  // PRACTICE TESTS
  @UseGuards(OptionalJwtAuthGuard)
  @Get('practice/tests')
  async getPracticeTests(
    @CurrentUser() user: User | null,
    @Query('level') level: JLPTCode = JLPTCode.N5,
    @Query('type') type?: string,
  ) {
    return this.learningService.getPracticeTests(level, type, user);
  }

  @UseGuards(JwtAuthGuard)
  @Post('practice/submit')
  async submitPracticeTest(
    @CurrentUser() user: User,
    @Body()
    body: {
      exerciseId: string;
      answers: Record<string, any>;
      durationSeconds: number;
    },
  ) {
    return this.learningService.submitPracticeTest(
      user.id,
      body.exerciseId,
      body.answers,
      body.durationSeconds,
    );
  }

  // VIDEO LEARNING
  @UseGuards(OptionalJwtAuthGuard)
  @Get('videos')
  async getVideos(
    @CurrentUser() user: User | null,
    @Query('level') level: JLPTCode = JLPTCode.N5,
    @Query('lessonId') lessonId?: string,
  ) {
    return this.learningService.getVideos(level, lessonId, user);
  }

  @UseGuards(OptionalJwtAuthGuard)
  @Get('videos/:id')
  async getVideoById(
    @CurrentUser() user: User | null,
    @Param('id') id: string,
  ) {
    return this.learningService.getVideoById(id, user);
  }

  @UseGuards(JwtAuthGuard)
  @Post('videos/:id/progress')
  async saveVideoProgress(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body()
    body: {
      watchedSeconds: number;
      durationSeconds: number;
      completed: boolean;
    },
  ) {
    return this.learningService.saveVideoProgress(
      user.id,
      id,
      body.watchedSeconds,
      body.durationSeconds,
      body.completed,
      user,
    );
  }
}
