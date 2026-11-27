import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard, RolesGuard } from '../auth/jwt-auth.guard';
import { Roles, CurrentUser } from '../auth/roles.decorator';
import { Role, User } from '@prisma/client';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.TEACHER)
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  // 1. OVERVIEW
  @Get('overview')
  async getOverview() {
    return this.adminService.getOverview();
  }

  // 2. STUDENTS
  @Get('students')
  async getStudents(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
    @Query('status') status?: string,
  ) {
    return this.adminService.getStudents(
      page ? parseInt(page) : 1,
      limit ? parseInt(limit) : 10,
      search,
      status,
    );
  }

  @Get('students/:id')
  async getStudentDetail(@Param('id') id: string) {
    return this.adminService.getStudentDetail(id);
  }

  @Put('students/:id/status')
  async toggleStudentStatus(
    @Param('id') id: string,
    @Body() body: { isActive: boolean },
  ) {
    return this.adminService.toggleStudentStatus(id, body.isActive);
  }

  // 3. COURSES
  @Get('courses')
  async getCourses() {
    return this.adminService.getCourses();
  }

  @Post('courses')
  async createCourse(@CurrentUser() user: User, @Body() body: any) {
    return this.adminService.createCourse({
      ...body,
      teacherId: user.id,
    });
  }

  @Put('courses/:id')
  async updateCourse(@Param('id') id: string, @Body() body: any) {
    return this.adminService.updateCourse(id, body);
  }

  @Delete('courses/:id')
  async deleteCourse(@Param('id') id: string) {
    return this.adminService.deleteCourse(id);
  }

  // 4. LESSONS
  @Get('lessons')
  async getLessons(@Query('courseId') courseId?: string) {
    return this.adminService.getLessons(courseId);
  }

  @Post('lessons')
  async createLesson(@Body() body: any) {
    return this.adminService.createLesson(body);
  }

  @Put('lessons/:id')
  async updateLesson(@Param('id') id: string, @Body() body: any) {
    return this.adminService.updateLesson(id, body);
  }

  @Delete('lessons/:id')
  async deleteLesson(@Param('id') id: string) {
    return this.adminService.deleteLesson(id);
  }

  // 5. VOCABULARY & EXCEL IMPORT/EXPORT
  @Get('vocabulary')
  async getVocabulary(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
    @Query('lessonId') lessonId?: string,
  ) {
    return this.adminService.getVocabulary(
      page ? parseInt(page) : 1,
      limit ? parseInt(limit) : 15,
      search,
      lessonId,
    );
  }

  @Post('vocabulary')
  async createVocabulary(@Body() body: any) {
    return this.adminService.createVocabulary(body);
  }

  @Put('vocabulary/:id')
  async updateVocabulary(@Param('id') id: string, @Body() body: any) {
    return this.adminService.updateVocabulary(id, body);
  }

  @Delete('vocabulary/:id')
  async deleteVocabulary(@Param('id') id: string) {
    return this.adminService.deleteVocabulary(id);
  }

  @Post('vocabulary/import')
  async importVocabularyExcel(
    @Body() body: { rows: any[]; lessonId?: string },
  ) {
    return this.adminService.importVocabularyExcel(body.rows, body.lessonId);
  }

  @Get('vocabulary/export')
  async exportVocabulary() {
    return this.adminService.exportVocabulary();
  }

  // 6. CONTENT MANAGEMENT (Kanji, Grammar, Reading, Listening)
  @Get('kanji')
  async getKanjiList(@Query('lessonId') lessonId?: string) {
    return this.adminService.getKanjiList(lessonId);
  }

  @Post('kanji')
  async createKanji(@Body() body: any) {
    return this.adminService.createKanji(body);
  }

  @Put('kanji/:id')
  async updateKanji(@Param('id') id: string, @Body() body: any) {
    return this.adminService.updateKanji(id, body);
  }

  @Delete('kanji/:id')
  async deleteKanji(@Param('id') id: string) {
    return this.adminService.deleteKanji(id);
  }

  @Get('grammar')
  async getGrammarList(@Query('lessonId') lessonId?: string) {
    return this.adminService.getGrammarList(lessonId);
  }

  @Post('grammar')
  async createGrammar(@Body() body: any) {
    return this.adminService.createGrammar(body);
  }

  @Put('grammar/:id')
  async updateGrammar(@Param('id') id: string, @Body() body: any) {
    return this.adminService.updateGrammar(id, body);
  }

  @Delete('grammar/:id')
  async deleteGrammar(@Param('id') id: string) {
    return this.adminService.deleteGrammar(id);
  }

  @Get('reading')
  async getReadingList(@Query('lessonId') lessonId?: string) {
    return this.adminService.getReadingList(lessonId);
  }

  @Post('reading')
  async createReading(@Body() body: any) {
    return this.adminService.createReading(body);
  }

  @Put('reading/:id')
  async updateReading(@Param('id') id: string, @Body() body: any) {
    return this.adminService.updateReading(id, body);
  }

  @Delete('reading/:id')
  async deleteReading(@Param('id') id: string) {
    return this.adminService.deleteReading(id);
  }

  @Get('listening')
  async getListeningList(@Query('lessonId') lessonId?: string) {
    return this.adminService.getListeningList(lessonId);
  }

  @Post('listening')
  async createListening(@Body() body: any) {
    return this.adminService.createListening(body);
  }

  @Put('listening/:id')
  async updateListening(@Param('id') id: string, @Body() body: any) {
    return this.adminService.updateListening(id, body);
  }

  @Delete('listening/:id')
  async deleteListening(@Param('id') id: string) {
    return this.adminService.deleteListening(id);
  }

  // 7. VIDEO & SUBTITLES
  @Get('videos')
  async getVideos(@Query('lessonId') lessonId?: string) {
    return this.adminService.getVideos(lessonId);
  }

  @Post('videos')
  async createVideo(@Body() body: any) {
    return this.adminService.createVideo(body);
  }

  @Put('videos/:id')
  async updateVideo(@Param('id') id: string, @Body() body: any) {
    return this.adminService.updateVideo(id, body);
  }

  @Delete('videos/:id')
  async deleteVideo(@Param('id') id: string) {
    return this.adminService.deleteVideo(id);
  }

  @Get('videos/:id/subtitles')
  async getVideoSubtitles(@Param('id') id: string) {
    return this.adminService.getVideoSubtitles(id);
  }

  @Post('videos/:id/subtitles')
  async createSubtitle(@Param('id') id: string, @Body() body: any) {
    return this.adminService.createSubtitle({ ...body, videoId: id });
  }

  @Put('videos/:id/subtitles/:subId')
  async updateSubtitle(@Param('subId') subId: string, @Body() body: any) {
    return this.adminService.updateSubtitle(subId, body);
  }

  @Delete('videos/:id/subtitles/:subId')
  async deleteSubtitle(@Param('subId') subId: string) {
    return this.adminService.deleteSubtitle(subId);
  }

  @Post('videos/:id/subtitles/bulk')
  async bulkUpdateSubtitles(
    @Param('id') id: string,
    @Body() body: { subtitles: any[] },
  ) {
    return this.adminService.bulkUpdateSubtitles(id, body.subtitles);
  }
}
