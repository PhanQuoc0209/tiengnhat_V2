import { Injectable, NotFoundException, ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { JLPTCode, ProgressStatus, Role, User, EnrollmentStatus } from '@prisma/client';

@Injectable()
export class LearningService {
  constructor(private prisma: PrismaService) {}

  // ============================================================================
  // RBAC & ENROLLMENT ACCESS CONTROL HELPER
  // ============================================================================
  private async getAccessibleLessonIds(
    levelCode: JLPTCode,
    user?: User | null,
    specificLessonId?: string,
  ): Promise<string[]> {
    const courses = await this.prisma.course.findMany({
      where: {
        level: { code: levelCode },
        isPublished: true,
      },
      select: { id: true },
    });
    const courseIds = courses.map((c) => c.id);
    if (courseIds.length === 0) return [];

    // If teacher: full access to all published content
    if (user && user.role === Role.TEACHER) {
      const allLessons = await this.prisma.lesson.findMany({
        where: {
          courseId: { in: courseIds },
          ...(specificLessonId ? { id: specificLessonId } : {}),
        },
        select: { id: true },
      });
      return allLessons.map((l) => l.id);
    }

    // Strict enrollment policy: Only students with APPROVED enrollment status have access
    if (!user || !user.id) {
      return [];
    }

    // Demo access control: restricted strictly to configured demo course (N5), lessons 1 and 2 only
    if ((user as any).isDemo) {
      if (levelCode !== JLPTCode.N5) {
        return [];
      }
      const demoLessons = await this.prisma.lesson.findMany({
        where: {
          courseId: { in: courseIds },
          orderIndex: { in: [1, 2] },
          ...(specificLessonId ? { id: specificLessonId } : {}),
        },
        select: { id: true },
      });
      return demoLessons.map((l) => l.id);
    }

    const enrollments = await this.prisma.enrollment.findMany({
      where: {
        userId: user.id,
        courseId: { in: courseIds },
        status: EnrollmentStatus.APPROVED,
      },
      select: { courseId: true },
    });
    const enrolledCourseIds = enrollments.map((e) => e.courseId);

    // If student has no APPROVED enrollment for this level: DENIED (No preview exception)
    if (enrolledCourseIds.length === 0) {
      return [];
    }

    const accessibleLessons = await this.prisma.lesson.findMany({
      where: {
        courseId: { in: enrolledCourseIds },
        ...(specificLessonId ? { id: specificLessonId } : {}),
      },
      select: { id: true },
    });

    return accessibleLessons.map((l) => l.id);
  }


  // 1. VOCABULARY MODULE
  async getVocabulary(
    levelCode: JLPTCode = JLPTCode.N5,
    userId?: string,
    search?: string,
    currentUser?: User | null,
  ) {
    const lessonIds = await this.getAccessibleLessonIds(levelCode, currentUser);

    const vocabList = await this.prisma.vocabulary.findMany({
      where: {
        lessonId: { in: lessonIds },
        ...(search
          ? {
              OR: [
                { word: { contains: search, mode: 'insensitive' } },
                { readingHiragana: { contains: search, mode: 'insensitive' } },
                { hanViet: { contains: search, mode: 'insensitive' } },
                { meaningVi: { contains: search, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      orderBy: { orderIndex: 'asc' },
    });

    // Attach student progress if userId provided
    let userProgressMap: Record<string, any> = {};
    if (userId) {
      const progress = await this.prisma.vocabularyProgress.findMany({
        where: { userId },
      });
      progress.forEach((p) => {
        userProgressMap[p.vocabularyId] = p;
      });
    }

    return vocabList.map((v) => {
      const p = userProgressMap[v.id];
      let status = 'NOT_LEARNED';
      if (p) {
        if (p.memoryLevel >= 3) status = 'MASTERED';
        else if (p.memoryLevel > 0) status = 'LEARNING';
        else status = 'NEEDS_REVIEW';
      }

      return {
        ...v,
        userProgress: p || null,
        status,
      };
    });
  }

  async updateVocabularyStatus(
    userId: string,
    vocabularyId: string,
    action: 'AGAIN' | 'HARD' | 'GOOD',
  ) {
    const existing = await this.prisma.vocabularyProgress.findUnique({
      where: {
        userId_vocabularyId: { userId, vocabularyId },
      },
    });

    let memoryLevel = existing ? existing.memoryLevel : 0;
    let repetitions = existing ? existing.repetitions + 1 : 1;
    let intervalDays = existing ? existing.intervalDays : 1;

    if (action === 'GOOD') {
      memoryLevel = Math.min(5, memoryLevel + 1);
      intervalDays = Math.round(intervalDays * 2.5);
    } else if (action === 'HARD') {
      memoryLevel = Math.max(1, memoryLevel);
      intervalDays = Math.max(1, Math.round(intervalDays * 1.2));
    } else {
      // AGAIN / FORGOT
      memoryLevel = 0;
      intervalDays = 1;
    }

    const nextReviewAt = new Date();
    nextReviewAt.setDate(nextReviewAt.getDate() + intervalDays);

    const record = await this.prisma.vocabularyProgress.upsert({
      where: {
        userId_vocabularyId: { userId, vocabularyId },
      },
      create: {
        userId,
        vocabularyId,
        memoryLevel,
        repetitions,
        intervalDays,
        nextReviewAt,
        lastReviewedAt: new Date(),
      },
      update: {
        memoryLevel,
        repetitions,
        intervalDays,
        nextReviewAt,
        lastReviewedAt: new Date(),
      },
    });

    return record;
  }

  // 2. KANJI MODULE
  async getKanji(
    levelCode: JLPTCode = JLPTCode.N5,
    search?: string,
    currentUser?: User | null,
  ) {
    const lessonIds = await this.getAccessibleLessonIds(levelCode, currentUser);

    return this.prisma.kanji.findMany({
      where: {
        lessonId: { in: lessonIds },
        ...(search
          ? {
              OR: [
                { character: { contains: search, mode: 'insensitive' } },
                { hanViet: { contains: search, mode: 'insensitive' } },
                { onyomi: { contains: search, mode: 'insensitive' } },
                { kunyomi: { contains: search, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      orderBy: { strokeCount: 'asc' },
    });
  }

  // 3. GRAMMAR MODULE
  async getGrammar(
    levelCode: JLPTCode = JLPTCode.N5,
    search?: string,
    currentUser?: User | null,
  ) {
    const lessonIds = await this.getAccessibleLessonIds(levelCode, currentUser);

    return this.prisma.grammar.findMany({
      where: {
        lessonId: { in: lessonIds },
        ...(search
          ? {
              OR: [
                { titlePattern: { contains: search, mode: 'insensitive' } },
                { meaningVi: { contains: search, mode: 'insensitive' } },
                { explanation: { contains: search, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
    });
  }

  // 4. READING MODULE
  async getReading(levelCode: JLPTCode = JLPTCode.N5, currentUser?: User | null) {
    const lessonIds = await this.getAccessibleLessonIds(levelCode, currentUser);

    return this.prisma.reading.findMany({
      where: { lessonId: { in: lessonIds } },
    });
  }

  // 5. LISTENING MODULE
  async getListening(levelCode: JLPTCode = JLPTCode.N5, currentUser?: User | null) {
    const lessonIds = await this.getAccessibleLessonIds(levelCode, currentUser);

    return this.prisma.listening.findMany({
      where: { lessonId: { in: lessonIds } },
    });
  }

  // 6. DICTATION MODULE
  async getDictation(levelCode: JLPTCode = JLPTCode.N5, currentUser?: User | null) {
    const lessonIds = await this.getAccessibleLessonIds(levelCode, currentUser);

    return this.prisma.exercise.findMany({
      where: {
        lessonId: { in: lessonIds },
        type: 'DICTATION',
      },
      include: {
        questions: true,
      },
    });
  }

  // 7. PRACTICE TESTS (PHASE 4)
  async getPracticeTests(
    levelCode: JLPTCode = JLPTCode.N5,
    testType?: string,
    currentUser?: User | null,
  ) {
    const lessonIds = await this.getAccessibleLessonIds(levelCode, currentUser);

    const exercises = await this.prisma.exercise.findMany({
      where: {
        lessonId: { in: lessonIds },
        ...(testType && testType !== 'ALL'
          ? { type: testType as any }
          : {}),
      },
      include: {
        questions: true,
        lesson: {
          include: {
            course: {
              include: { level: true },
            },
          },
        },
      },
    });

    return exercises;
  }

  async submitPracticeTest(
    userId: string,
    exerciseId: string,
    answers: Record<string, any>,
    durationSeconds: number,
  ) {
    const exercise = await this.prisma.exercise.findUnique({
      where: { id: exerciseId },
      include: { questions: true },
    });

    if (!exercise) {
      throw new NotFoundException('Không tìm thấy bài thi');
    }

    let correctCount = 0;
    const questionsReview: any[] = [];
    const wrongQuestions: any[] = [];

    exercise.questions.forEach((q) => {
      const userAnswer = answers[q.id];
      const isCorrect =
        userAnswer !== undefined &&
        (userAnswer === q.correctAnswer ||
          String(userAnswer).trim().toLowerCase() === String(q.optionsJson?.[q.correctAnswer] || '').trim().toLowerCase() ||
          String(userAnswer).trim().toLowerCase() === String(q.explanation || '').trim().toLowerCase());

      if (isCorrect) {
        correctCount++;
      } else {
        wrongQuestions.push({
          questionId: q.id,
          questionText: q.questionText,
          userAnswer,
          correctAnswer: q.correctAnswer,
          explanation: q.explanation,
        });
      }

      questionsReview.push({
        questionId: q.id,
        questionText: q.questionText,
        options: q.optionsJson,
        userAnswer,
        correctAnswer: q.correctAnswer,
        isCorrect,
        explanation: q.explanation,
      });
    });

    const totalQuestions = exercise.questions.length || 1;
    const score = Math.round((correctCount / totalQuestions) * 100);
    const passed = score >= 60;

    // Save attempt in database
    const attempt = await this.prisma.quizAttempt.create({
      data: {
        userId,
        exerciseId,
        score,
        maxScore: 100,
        passed,
        userAnswersJson: {
          answers,
          durationSeconds,
          correctCount,
          wrongCount: totalQuestions - correctCount,
          score,
        },
      },
    });

    return {
      attemptId: attempt.id,
      totalQuestions,
      correctCount,
      wrongCount: totalQuestions - correctCount,
      score,
      passed,
      durationSeconds,
      wrongQuestions,
      questionsReview,
    };
  }

  async submitDictation(
    userId: string,
    exerciseId: string,
    questionId: string,
    userInput: string,
  ) {
    const question = await this.prisma.question.findUnique({
      where: { id: questionId },
    });

    if (!question) {
      throw new NotFoundException('Không tìm thấy câu hỏi chính tả');
    }

    const expected = question.questionText.trim();
    const actual = userInput.trim();

    // Character-by-character comparison
    const maxLen = Math.max(expected.length, actual.length);
    let matchedChars = 0;
    const diff: { char: string; status: 'CORRECT' | 'WRONG' | 'MISSING' }[] = [];

    for (let i = 0; i < expected.length; i++) {
      const expChar = expected[i];
      const actChar = actual[i];

      if (actChar === expChar) {
        matchedChars++;
        diff.push({ char: expChar, status: 'CORRECT' });
      } else if (actChar !== undefined) {
        diff.push({ char: actChar, status: 'WRONG' });
      } else {
        diff.push({ char: expChar, status: 'MISSING' });
      }
    }

    const accuracyPercent = Math.round((matchedChars / expected.length) * 100);
    const passed = accuracyPercent >= 80;

    // Save attempt in database
    const attempt = await this.prisma.quizAttempt.create({
      data: {
        userId,
        exerciseId,
        score: accuracyPercent,
        maxScore: 100,
        passed,
        userAnswersJson: {
          userInput: actual,
          expected,
          accuracyPercent,
        },
      },
    });

    return {
      accuracyPercent,
      passed,
      expected,
      userInput: actual,
      diff,
      attemptId: attempt.id,
    };
  }

  // 7. LESSON PROGRESS
  async updateLessonProgress(
    userId: string,
    lessonId: string,
    status: ProgressStatus,
    progressPercent: number,
    currentUser?: User,
  ) {
    // 1. Verify that the lesson exists
    const lesson = await this.prisma.lesson.findUnique({
      where: { id: lessonId },
      select: { id: true, courseId: true },
    });

    if (!lesson) {
      throw new NotFoundException('Bài học không tồn tại trong hệ thống.');
    }

    // 2. Explicitly reject DEMO identities with ForbiddenException
    if ((currentUser as any)?.isDemo || currentUser?.role === ('DEMO' as any)) {
      throw new ForbiddenException('Tài khoản Demo không có quyền ghi nhận tiến độ học tập.');
    }

    // 3. For STUDENT identities, require an APPROVED enrollment matching the exact lesson.courseId
    if (!currentUser || currentUser.role === Role.STUDENT) {
      const enrollment = await this.prisma.enrollment.findUnique({
        where: {
          userId_courseId: {
            userId,
            courseId: lesson.courseId,
          },
        },
        select: { status: true },
      });

      if (!enrollment || enrollment.status !== EnrollmentStatus.APPROVED) {
        throw new ForbiddenException(
          'Bạn cần đăng ký khóa học và được phê duyệt để cập nhật tiến độ bài học này.',
        );
      }
    } else if (currentUser.role !== Role.TEACHER) {
      throw new ForbiddenException('Bạn không có quyền thực hiện thao tác này.');
    }

    return this.prisma.learningProgress.upsert({
      where: {
        userId_lessonId: { userId, lessonId },
      },
      create: {
        userId,
        lessonId,
        status,
        progressPercent,
        lastAccessedAt: new Date(),
      },
      update: {
        status,
        progressPercent,
        lastAccessedAt: new Date(),
      },
    });
  }

  // 8. VIDEO LEARNING
  async getVideos(
    levelCode: JLPTCode = JLPTCode.N5,
    lessonId?: string,
    currentUser?: User | null,
  ) {
    const lessonIds = await this.getAccessibleLessonIds(levelCode, currentUser, lessonId);
    return this.prisma.video.findMany({
      where: {
        lessonId: { in: lessonIds },
      },
      include: {
        subtitles: {
          orderBy: { startTimeMs: 'asc' },
        },
        lesson: {
          include: {
            course: {
              include: { level: true },
            },
            vocabularies: true,
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  async getVideoById(videoId: string, currentUser?: User | null) {
    const video = await this.prisma.video.findUnique({
      where: { id: videoId },
      include: {
        subtitles: {
          orderBy: { startTimeMs: 'asc' },
        },
        lesson: {
          include: {
            course: {
              include: { level: true },
            },
            vocabularies: true,
          },
        },
      },
    });

    if (!video) {
      throw new NotFoundException('Không tìm thấy video');
    }

    if (!video.lesson?.course?.isPublished) {
      throw new NotFoundException('Khóa học chưa được công khai');
    }

    // Access control: strictly requires APPROVED enrollment (no orderIndex or free preview bypass)
    if (currentUser?.role !== Role.TEACHER) {
      if (!currentUser) {
        throw new UnauthorizedException('Bạn cần đăng nhập để truy cập video bài học này.');
      }

      // Demo Access Policy: restricted strictly to configured demo course (N5), lessons 1 & 2 only
      if ((currentUser as any).isDemo) {
        const isDemoEligible =
          video.lesson?.course?.level?.code === JLPTCode.N5 &&
          video.lesson?.orderIndex <= 2;
        if (!isDemoEligible) {
          throw new ForbiddenException(
            'Tài khoản Demo chỉ có quyền truy cập video Bài 1 và Bài 2 của khóa học N5. Vui lòng đăng ký khóa học để tiếp tục học.',
          );
        }
        return video;
      }

      const enrollment = await this.prisma.enrollment.findFirst({
        where: {
          userId: currentUser.id,
          courseId: video.lesson.courseId,
          status: EnrollmentStatus.APPROVED,
        },
      });
      if (!enrollment) {
        throw new ForbiddenException('Bạn cần đăng ký khóa học và được duyệt để truy cập video bài học này.');
      }
    }

    return video;
  }

  async saveVideoProgress(
    userId: string,
    videoId: string,
    watchedSeconds: number,
    durationSeconds: number,
    completed: boolean,
    currentUser?: User,
  ) {
    const video = await this.prisma.video.findUnique({
      where: { id: videoId },
      select: { lessonId: true },
    });

    if (video) {
      const progressPercent =
        durationSeconds > 0
          ? Math.min(100, Math.round((watchedSeconds / durationSeconds) * 100))
          : completed
          ? 100
          : 0;
      const status: ProgressStatus =
        completed || progressPercent >= 90
          ? ProgressStatus.COMPLETED
          : ProgressStatus.IN_PROGRESS;

      await this.updateLessonProgress(
        userId,
        video.lessonId,
        status,
        progressPercent,
        currentUser,
      );
    }

    return {
      videoId,
      watchedSeconds,
      durationSeconds,
      completed,
      savedAt: new Date().toISOString(),
    };
  }
}
