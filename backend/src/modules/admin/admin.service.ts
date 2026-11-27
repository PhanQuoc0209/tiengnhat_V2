import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { JLPTCode, Role } from '@prisma/client';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  // 1. OVERVIEW
  async getOverview() {
    const [totalStudents, totalCourses, totalLessons, totalExercises, totalVocab, totalKanji] =
      await Promise.all([
        this.prisma.user.count({ where: { role: Role.STUDENT } }),
        this.prisma.course.count(),
        this.prisma.lesson.count(),
        this.prisma.exercise.count(),
        this.prisma.vocabulary.count(),
        this.prisma.kanji.count(),
      ]);

    // Recent student learning activities
    const recentAttempts = await this.prisma.quizAttempt.findMany({
      take: 10,
      orderBy: { completedAt: 'desc' },
      include: {
        user: { select: { id: true, fullName: true, email: true, avatarUrl: true } },
        exercise: { select: { id: true, title: true, type: true } },
      },
    });

    const recentProgress = await this.prisma.learningProgress.findMany({
      take: 10,
      orderBy: { lastAccessedAt: 'desc' },
      include: {
        user: { select: { id: true, fullName: true, email: true } },
        lesson: { select: { id: true, title: true } },
      },
    });

    return {
      metrics: {
        totalStudents,
        totalCourses,
        totalLessons,
        totalExercises,
        totalVocab,
        totalKanji,
      },
      recentAttempts: recentAttempts.map((a) => ({
        id: a.id,
        studentName: a.user.fullName,
        studentEmail: a.user.email,
        exerciseTitle: a.exercise.title,
        exerciseType: a.exercise.type,
        score: a.score,
        passed: a.passed,
        time: a.completedAt,
      })),
      recentProgress: recentProgress.map((p) => ({
        id: p.id,
        studentName: p.user.fullName,
        studentEmail: p.user.email,
        lessonTitle: p.lesson.title,
        status: p.status,
        progressPercent: p.progressPercent,
        time: p.lastAccessedAt,
      })),
    };
  }

  // 2. STUDENT MANAGEMENT
  async getStudents(page = 1, limit = 10, search?: string, status?: string) {
    const skip = (page - 1) * limit;

    const where: any = { role: Role.STUDENT };
    if (search) {
      where.OR = [
        { fullName: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (status === 'ACTIVE') where.isActive = true;
    if (status === 'LOCKED') where.isActive = false;

    const [total, students] = await Promise.all([
      this.prisma.user.count({ where }),
      this.prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          profile: true,
          _count: {
            select: {
              progress: true,
              quizAttempts: true,
              vocabProgress: true,
            },
          },
        },
      }),
    ]);

    return {
      data: students.map((s) => ({
        id: s.id,
        email: s.email,
        fullName: s.fullName,
        phone: s.phone,
        avatarUrl: s.avatarUrl,
        isActive: s.isActive,
        createdAt: s.createdAt,
        targetLevel: s.profile?.targetLevel || 'N5',
        completedLessonsCount: s._count.progress,
        quizAttemptsCount: s._count.quizAttempts,
        vocabLearnedCount: s._count.vocabProgress,
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getStudentDetail(id: string) {
    const student = await this.prisma.user.findUnique({
      where: { id },
      include: {
        profile: true,
        progress: {
          include: { lesson: { select: { title: true, courseId: true } } },
          orderBy: { lastAccessedAt: 'desc' },
        },
        quizAttempts: {
          include: { exercise: { select: { title: true, type: true } } },
          orderBy: { completedAt: 'desc' },
          take: 20,
        },
      },
    });

    if (!student) {
      throw new NotFoundException('Không tìm thấy học viên');
    }

    return student;
  }

  async toggleStudentStatus(id: string, isActive: boolean) {
    return this.prisma.user.update({
      where: { id },
      data: { isActive },
    });
  }

  // 3. COURSE MANAGEMENT
  async getCourses() {
    return this.prisma.course.findMany({
      include: {
        level: true,
        _count: { select: { lessons: true } },
      },
      orderBy: { orderIndex: 'asc' },
    });
  }

  async createCourse(dto: {
    levelCode: JLPTCode;
    title: string;
    slug: string;
    subtitle?: string;
    description: string;
    price?: number;
    originalPrice?: number;
    badge?: string;
    teacherId?: string;
  }) {
    const level = await this.prisma.jLPTLevel.findUnique({
      where: { code: dto.levelCode },
    });
    if (!level) throw new BadRequestException('Cấp độ JLPT không tồn tại');

    // Ensure teacherId is assigned
    let teacherId = dto.teacherId;
    if (!teacherId) {
      const teacher = await this.prisma.user.findFirst({
        where: { role: Role.TEACHER },
      });
      if (!teacher) {
        throw new BadRequestException('Chưa có tài khoản Giáo viên trong hệ thống để gán khóa học.');
      }
      teacherId = teacher.id;
    }

    return this.prisma.course.create({
      data: {
        levelId: level.id,
        teacherId,
        title: dto.title,
        slug: dto.slug,
        subtitle: dto.subtitle,
        description: dto.description,
        price: dto.price || 0,
        originalPrice: dto.originalPrice || 0,
        badge: dto.badge,
        isPublished: true,
      },
    });
  }

  async updateCourse(id: string, dto: any) {
    return this.prisma.course.update({
      where: { id },
      data: dto,
    });
  }

  async deleteCourse(id: string) {
    // Business decision #3: Course ON DELETE RESTRICT, ẩn bằng isPublished = false (Soft Archive)
    return this.prisma.course.update({
      where: { id },
      data: { isPublished: false },
    });
  }

  // 4. LESSON MANAGEMENT
  async getLessons(courseId?: string) {
    return this.prisma.lesson.findMany({
      where: courseId ? { courseId } : {},
      include: {
        course: { include: { level: true } },
        _count: {
          select: {
            vocabularies: true,
            kanjis: true,
            grammars: true,
            readings: true,
            listenings: true,
            exercises: true,
            videos: true,
          },
        },
      },
      orderBy: { orderIndex: 'asc' },
    });
  }

  async createLesson(dto: {
    courseId: string;
    title: string;
    summary?: string;
    orderIndex?: number;
    estimatedMinutes?: number;
    isFreePreview?: boolean;
  }) {
    return this.prisma.lesson.create({
      data: {
        courseId: dto.courseId,
        title: dto.title,
        summary: dto.summary,
        orderIndex: dto.orderIndex || 0,
        estimatedMinutes: dto.estimatedMinutes || 30,
        isFreePreview: dto.isFreePreview || false,
      },
    });
  }

  async updateLesson(id: string, dto: any) {
    return this.prisma.lesson.update({
      where: { id },
      data: dto,
    });
  }

  async deleteLesson(id: string) {
    return this.prisma.lesson.delete({
      where: { id },
    });
  }

  // 5. VOCABULARY MANAGEMENT & EXCEL IMPORT/EXPORT
  async getVocabulary(page = 1, limit = 15, search?: string, lessonId?: string) {
    const skip = (page - 1) * limit;
    const where: any = {};
    if (lessonId) where.lessonId = lessonId;
    if (search) {
      where.OR = [
        { word: { contains: search, mode: 'insensitive' } },
        { readingHiragana: { contains: search, mode: 'insensitive' } },
        { hanViet: { contains: search, mode: 'insensitive' } },
        { meaningVi: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [total, items] = await Promise.all([
      this.prisma.vocabulary.count({ where }),
      this.prisma.vocabulary.findMany({
        where,
        skip,
        take: limit,
        include: {
          lesson: {
            include: { course: { include: { level: true } } },
          },
        },
        orderBy: { orderIndex: 'asc' },
      }),
    ]);

    return {
      data: items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async createVocabulary(dto: {
    lessonId: string;
    word: string;
    readingHiragana: string;
    romaji?: string;
    hanViet?: string;
    meaningVi: string;
    exampleJp?: string;
    exampleVi?: string;
    audioUrl?: string;
    orderIndex?: number;
  }) {
    return this.prisma.vocabulary.create({
      data: dto,
    });
  }

  async updateVocabulary(id: string, dto: any) {
    return this.prisma.vocabulary.update({
      where: { id },
      data: dto,
    });
  }

  async deleteVocabulary(id: string) {
    return this.prisma.vocabulary.delete({
      where: { id },
    });
  }

  // EXCEL IMPORT WITH STRICT VALIDATION
  async importVocabularyExcel(rows: any[], targetLessonId?: string) {
    const errors: { row: number; error: string; data: any }[] = [];
    const validRows: any[] = [];

    // If no lessonId provided, fallback to the first lesson in database
    let defaultLessonId = targetLessonId;
    if (!defaultLessonId) {
      const firstLesson = await this.prisma.lesson.findFirst();
      if (!firstLesson) {
        throw new BadRequestException('Hệ thống chưa có bài học nào để gán từ vựng.');
      }
      defaultLessonId = firstLesson.id;
    }

    // Iterate through rows and validate
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const rowNum = i + 1;

      // Extract fields matching Japanese, Hiragana, Furigana, Meaning, Example, JLPT Level, Word Type
      const word = row.Japanese || row.word || row['Từ vựng'];
      const reading = row.Hiragana || row.readingHiragana || row.Furigana || row['Cách đọc'];
      const meaning = row.Meaning || row.meaningVi || row['Ý nghĩa'] || row['Nghĩa'];
      const hanViet = row.hanViet || row['Hán Việt'] || '';
      const exampleJp = row.Example || row.exampleJp || row['Ví dụ tiếng Nhật'] || '';
      const exampleVi = row.exampleVi || row['Dịch nghĩa ví dụ'] || '';

      if (!word || typeof word !== 'string' || !word.trim()) {
        errors.push({
          row: rowNum,
          error: 'Thiếu trường từ vựng tiếng Nhật (Japanese / word)',
          data: row,
        });
        continue;
      }

      if (!reading || typeof reading !== 'string' || !reading.trim()) {
        errors.push({
          row: rowNum,
          error: 'Thiếu trường âm đọc Hiragana (Hiragana / readingHiragana)',
          data: row,
        });
        continue;
      }

      if (!meaning || typeof meaning !== 'string' || !meaning.trim()) {
        errors.push({
          row: rowNum,
          error: 'Thiếu trường dịch nghĩa tiếng Việt (Meaning / meaningVi)',
          data: row,
        });
        continue;
      }

      validRows.push({
        lessonId: defaultLessonId,
        word: word.trim(),
        readingHiragana: reading.trim(),
        hanViet: hanViet.trim() || undefined,
        meaningVi: meaning.trim(),
        exampleJp: exampleJp.trim() || undefined,
        exampleVi: exampleVi.trim() || undefined,
      });
    }

    // Insert valid records in a single transaction
    let importedCount = 0;
    if (validRows.length > 0) {
      const result = await this.prisma.vocabulary.createMany({
        data: validRows,
        skipDuplicates: true,
      });
      importedCount = result.count;
    }

    return {
      totalRows: rows.length,
      importedCount,
      failedCount: errors.length,
      errors,
    };
  }

  async exportVocabulary() {
    return this.prisma.vocabulary.findMany({
      include: {
        lesson: {
          include: {
            course: { include: { level: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // 6. CONTENT MANAGEMENT (Kanji, Grammar, Reading, Listening)
  async getKanjiList(lessonId?: string) {
    return this.prisma.kanji.findMany({
      where: lessonId ? { lessonId } : {},
      include: { lesson: true },
      orderBy: { strokeCount: 'asc' },
    });
  }

  async createKanji(dto: any) {
    return this.prisma.kanji.create({ data: dto });
  }

  async updateKanji(id: string, dto: any) {
    return this.prisma.kanji.update({ where: { id }, data: dto });
  }

  async deleteKanji(id: string) {
    return this.prisma.kanji.delete({ where: { id } });
  }

  async getGrammarList(lessonId?: string) {
    return this.prisma.grammar.findMany({
      where: lessonId ? { lessonId } : {},
      include: { lesson: true },
    });
  }

  async createGrammar(dto: any) {
    return this.prisma.grammar.create({ data: dto });
  }

  async updateGrammar(id: string, dto: any) {
    return this.prisma.grammar.update({ where: { id }, data: dto });
  }

  async deleteGrammar(id: string) {
    return this.prisma.grammar.delete({ where: { id } });
  }

  async getReadingList(lessonId?: string) {
    return this.prisma.reading.findMany({
      where: lessonId ? { lessonId } : {},
      include: { lesson: true },
    });
  }

  async createReading(dto: any) {
    return this.prisma.reading.create({ data: dto });
  }

  async updateReading(id: string, dto: any) {
    return this.prisma.reading.update({ where: { id }, data: dto });
  }

  async deleteReading(id: string) {
    return this.prisma.reading.delete({ where: { id } });
  }

  async getListeningList(lessonId?: string) {
    return this.prisma.listening.findMany({
      where: lessonId ? { lessonId } : {},
      include: { lesson: true },
    });
  }

  async createListening(dto: any) {
    return this.prisma.listening.create({ data: dto });
  }

  async updateListening(id: string, dto: any) {
    return this.prisma.listening.update({ where: { id }, data: dto });
  }

  async deleteListening(id: string) {
    return this.prisma.listening.delete({ where: { id } });
  }

  // 7. VIDEO & BILINGUAL SUBTITLES MANAGEMENT
  async getVideos(lessonId?: string) {
    return this.prisma.video.findMany({
      where: lessonId ? { lessonId } : {},
      include: {
        lesson: {
          include: { course: { include: { level: true } } },
        },
        subtitles: { orderBy: { startTimeMs: 'asc' } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createVideo(dto: {
    lessonId: string;
    title: string;
    videoUrl: string;
    durationSeconds?: number;
  }) {
    return this.prisma.video.create({
      data: {
        lessonId: dto.lessonId,
        title: dto.title,
        videoUrl: dto.videoUrl,
        durationSeconds: dto.durationSeconds || 0,
      },
    });
  }

  async updateVideo(id: string, dto: any) {
    return this.prisma.video.update({
      where: { id },
      data: dto,
    });
  }

  async deleteVideo(id: string) {
    return this.prisma.video.delete({
      where: { id },
    });
  }

  async getVideoSubtitles(videoId: string) {
    return this.prisma.subtitle.findMany({
      where: { videoId },
      orderBy: { startTimeMs: 'asc' },
    });
  }

  async createSubtitle(dto: {
    videoId: string;
    startTimeMs: number;
    endTimeMs: number;
    textJp: string;
    textVi: string;
    orderIndex?: number;
  }) {
    return this.prisma.subtitle.create({
      data: dto,
    });
  }

  async updateSubtitle(id: string, dto: any) {
    return this.prisma.subtitle.update({
      where: { id },
      data: dto,
    });
  }

  async deleteSubtitle(id: string) {
    return this.prisma.subtitle.delete({
      where: { id },
    });
  }

  async bulkUpdateSubtitles(videoId: string, subtitles: any[]) {
    // Replace all existing subtitles with new list
    await this.prisma.subtitle.deleteMany({
      where: { videoId },
    });

    if (subtitles.length > 0) {
      await this.prisma.subtitle.createMany({
        data: subtitles.map((s, idx) => ({
          videoId,
          startTimeMs: Number(s.startTimeMs) || 0,
          endTimeMs: Number(s.endTimeMs) || 0,
          textJp: s.textJp || '',
          textVi: s.textVi || '',
          orderIndex: idx,
        })),
      });
    }

    return this.getVideoSubtitles(videoId);
  }
}
