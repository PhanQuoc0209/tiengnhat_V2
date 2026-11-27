import { PrismaClient, Role, JLPTCode, ExerciseType, ProgressStatus } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding (Idempotent & Safe Mode)...');

  // 1. Production security checks & credential resolution
  const isProduction = process.env.NODE_ENV === 'production';
  const DEFAULT_TEACHER_EMAIL = 'admin.sensei@nihongo.edu.vn';
  const DEFAULT_TEACHER_PASSWORD = 'Sensei@2026!Master';
  const DEFAULT_STUDENT_EMAIL = 'hocvien.demo@nihongo.edu.vn';
  const DEFAULT_STUDENT_PASSWORD = 'Student@123';

  // Production MUST reject default credentials and require explicit configuration
  if (isProduction) {
    const rawTeacherEmail = process.env.INITIAL_TEACHER_EMAIL?.trim().toLowerCase();
    const rawTeacherPassword = process.env.INITIAL_TEACHER_PASSWORD;

    if (!rawTeacherEmail || !rawTeacherPassword) {
      throw new Error(
        'FATAL: INITIAL_TEACHER_EMAIL and INITIAL_TEACHER_PASSWORD environment variables are strictly required in production mode!',
      );
    }

    if (rawTeacherEmail === DEFAULT_TEACHER_EMAIL) {
      throw new Error(
        `FATAL: Default demo teacher email (${DEFAULT_TEACHER_EMAIL}) is strictly prohibited in production mode!`,
      );
    }

    if (rawTeacherPassword === DEFAULT_TEACHER_PASSWORD) {
      throw new Error(
        'FATAL: Default demo teacher password is strictly prohibited in production mode!',
      );
    }

    if (rawTeacherPassword.length < 12) {
      throw new Error(
        'FATAL: INITIAL_TEACHER_PASSWORD must be at least 12 characters long in production mode!',
      );
    }
  }

  const teacherEmail = (process.env.INITIAL_TEACHER_EMAIL || DEFAULT_TEACHER_EMAIL).toLowerCase().trim();
  const teacherFullName = (process.env.INITIAL_TEACHER_FULLNAME || 'Thầy Hậu Huỳnh (Sensei)').trim();
  const teacherPhone = (process.env.INITIAL_TEACHER_PHONE || '0988123456').trim();
  const teacherPassword = process.env.INITIAL_TEACHER_PASSWORD || DEFAULT_TEACHER_PASSWORD;

  // 2. Hash Teacher password
  const adminPasswordHash = await bcrypt.hash(teacherPassword, 10);

  // 3. Create Admin / Teacher account (Idempotent - Single Teacher Guarantee)
  let admin = await prisma.user.findFirst({
    where: { role: Role.TEACHER },
  });

  if (!admin) {
    try {
      admin = await prisma.user.create({
        data: {
          email: teacherEmail,
          phone: teacherPhone,
          fullName: teacherFullName,
          passwordHash: adminPasswordHash,
          role: Role.TEACHER,
          avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150',
        },
      });
      console.log(`✅ Created Teacher: ${admin.email}`);
    } catch (err: any) {
      if (err.code === 'P2002') {
        admin = (await prisma.user.findFirst({ where: { role: Role.TEACHER } }))!;
        console.log(`ℹ️ Teacher already exists: ${admin.email}`);
      } else {
        throw err;
      }
    }
  } else {
    console.log(`ℹ️ Existing Teacher found: ${admin.email} - Reusing.`);
  }

  // 4. Student account (Strictly reject demo student in Production)
  let student: any = null;
  const hasExplicitStudent = Boolean(process.env.INITIAL_STUDENT_EMAIL?.trim()) && Boolean(process.env.INITIAL_STUDENT_PASSWORD);
  const isDefaultStudent = (process.env.INITIAL_STUDENT_EMAIL?.trim().toLowerCase() === DEFAULT_STUDENT_EMAIL) ||
    (process.env.INITIAL_STUDENT_PASSWORD === DEFAULT_STUDENT_PASSWORD);

  if (isProduction && (!hasExplicitStudent || isDefaultStudent)) {
    console.log('ℹ️ Production mode: Skipping demo student creation (no non-default student credentials provided).');
  } else {
    const studentEmail = (process.env.INITIAL_STUDENT_EMAIL || DEFAULT_STUDENT_EMAIL).toLowerCase().trim();
    const studentFullName = (process.env.INITIAL_STUDENT_FULLNAME || 'Trần Văn Minh').trim();
    const studentPhone = (process.env.INITIAL_STUDENT_PHONE || '0912345678').trim();
    const studentPassword = process.env.INITIAL_STUDENT_PASSWORD || DEFAULT_STUDENT_PASSWORD;
    const studentPasswordHash = await bcrypt.hash(studentPassword, 10);

    student = await prisma.user.findUnique({
      where: { email: studentEmail },
    });

    if (!student) {
      student = await prisma.user.create({
        data: {
          email: studentEmail,
          phone: studentPhone,
          fullName: studentFullName,
          passwordHash: studentPasswordHash,
          role: Role.STUDENT,
          avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
          profile: {
            create: {
              targetLevel: JLPTCode.N5,
              currentLevel: 'N5 Sơ cấp',
              dailyGoalMinutes: 45,
              notes: 'Mục tiêu đỗ JLPT N5 140+ vào kỳ thi tháng 7',
            },
          },
        },
      });
      console.log(`✅ Created Student: ${student.email}`);
    } else {
      console.log(`ℹ️ Existing Student found: ${student.email} - Reusing.`);
    }
  }

  // 5. Create JLPT Levels
  const levelN5 = await prisma.jLPTLevel.upsert({
    where: { code: JLPTCode.N5 },
    update: {},
    create: {
      code: JLPTCode.N5,
      title: 'JLPT N5 — Khởi Đầu Vững Chắc',
      tagline: 'Nền móng phát âm chuẩn, bảng chữ cái và giao tiếp cơ bản thường ngày',
      description: 'Làm chủ trọn vẹn 2 bảng chữ cái, 120 Kanji căn bản và 25 bài sơ cấp.',
      duration: '2 - 3 Tháng',
      orderIndex: 1,
      requiredVocab: 800,
      requiredKanji: 120,
      requiredGrammar: 60,
    },
  });

  const levelN4 = await prisma.jLPTLevel.upsert({
    where: { code: JLPTCode.N4 },
    update: {},
    create: {
      code: JLPTCode.N4,
      title: 'JLPT N4 — Nâng Tầm Giao Tiếp',
      tagline: 'Làm chủ các thể động từ biến hóa và câu ghép diễn đạt tự nhiên',
      description: 'Chinh phục 8 thể động từ phức hợp và giao tiếp phản xạ trôi chảy.',
      duration: '3 - 4 Tháng',
      orderIndex: 2,
      requiredVocab: 1200,
      requiredKanji: 200,
      requiredGrammar: 80,
    },
  });

  const levelN3 = await prisma.jLPTLevel.upsert({
    where: { code: JLPTCode.N3 },
    update: {},
    create: {
      code: JLPTCode.N3,
      title: 'JLPT N3 — Bứt Phá Trung Cấp',
      tagline: 'Chiếc chìa khóa vàng mở ra cơ hội làm việc trong môi trường Nhật Bản',
      description: 'Chuyển hóa tư duy từ câu đơn sang diễn đạt logic đa tầng.',
      duration: '4 - 5 Tháng',
      orderIndex: 3,
      requiredVocab: 1800,
      requiredKanji: 350,
      requiredGrammar: 110,
    },
  });

  const levelN2 = await prisma.jLPTLevel.upsert({
    where: { code: JLPTCode.N2 },
    update: {},
    create: {
      code: JLPTCode.N2,
      title: 'JLPT N2 — Đỉnh Cao Chuyên Nghiệp',
      tagline: 'Làm chủ tiếng Nhật học thuật, đàm phán thương mại và môi trường chuyên gia',
      description: 'Cấp độ tiêu chuẩn của các tập đoàn đa quốc gia và BrSE/Comtor.',
      duration: '5 - 6 Tháng',
      orderIndex: 4,
      requiredVocab: 2500,
      requiredKanji: 500,
      requiredGrammar: 130,
    },
  });

  // 6. Create Featured Courses
  const courseN5 = await prisma.course.upsert({
    where: { slug: 'khoa-hoc-tieng-nhat-n5-nhap-mon-toan-dien' },
    update: { teacherId: admin.id, isPublished: true },
    create: {
      levelId: levelN5.id,
      teacherId: admin.id,
      isPublished: true,
      title: 'Khóa Học Tiếng Nhật N5: Nhập Môn Toàn Diện',
      slug: 'khoa-hoc-tieng-nhat-n5-nhap-mon-toan-dien',
      subtitle: 'Xây dựng gốc rễ vững chắc từ phát âm, chữ viết đến 25 bài sơ cấp chuẩn mực',
      description: 'Khóa học thiết kế tỉ mỉ bởi Thầy Hậu Huỳnh với Flashcard SRS, Kanji câu chuyện và Dictation.',
      price: 1890000,
      originalPrice: 2800000,
      badge: 'Bán chạy nhất',
      orderIndex: 1,
    },
  });

  const courseN4 = await prisma.course.upsert({
    where: { slug: 'khoa-hoc-tieng-nhat-n4-tang-toc-giao-tiep' },
    update: { teacherId: admin.id, isPublished: true },
    create: {
      levelId: levelN4.id,
      teacherId: admin.id,
      isPublished: true,
      title: 'Khóa Học Tiếng Nhật N4: Tăng Tốc & Phản Xạ Giao Tiếp',
      slug: 'khoa-hoc-tieng-nhat-n4-tang-toc-giao-tiep',
      subtitle: 'Chinh phục toàn bộ các thể động từ biến hóa và câu ghép tự nhiên',
      description: 'Làm chủ các thể bị động, sai khiến, cho nhận và 200 Kanji trung sơ cấp.',
      price: 2290000,
      originalPrice: 3200000,
      badge: 'Được yêu thích',
      orderIndex: 2,
    },
  });

  // Assign N3 and N2 courses to the single Teacher as per business decision #7
  await prisma.course.upsert({
    where: { slug: 'khoa-hoc-tieng-nhat-n3-chinh-phuc-trung-cap' },
    update: { teacherId: admin.id, isPublished: true },
    create: {
      levelId: levelN3.id,
      teacherId: admin.id,
      isPublished: true,
      title: 'Khóa Học Tiếng Nhật N3: Bứt Phá Trung Cấp',
      slug: 'khoa-hoc-tieng-nhat-n3-chinh-phuc-trung-cap',
      subtitle: 'Đọc hiểu mượt mà tài liệu công việc, làm chủ ngữ pháp sắc thái tương đồng',
      description: 'Làm quen với tốc độ đọc nhanh, cách phân biệt các mẫu câu dễ gây nhầm lẫn trong kỳ thi thật.',
      price: 2690000,
      originalPrice: 3800000,
      badge: 'Mục tiêu đi làm',
      orderIndex: 3,
    },
  });

  await prisma.course.upsert({
    where: { slug: 'khoa-hoc-tieng-nhat-n2-cao-cap-thuong-mai' },
    update: { teacherId: admin.id, isPublished: true },
    create: {
      levelId: levelN2.id,
      teacherId: admin.id,
      isPublished: true,
      title: 'Khóa Học Tiếng Nhật N2: Tiếng Nhật Thương Mại & Học Thuật',
      slug: 'khoa-hoc-tieng-nhat-n2-cao-cap-thuong-mai',
      subtitle: 'Chinh phục cánh cửa BrSE, Comtor và làm việc tại các tập đoàn công nghệ hàng đầu',
      description: 'Rèn luyện tư duy phân tích các bài văn nghị luận dài, kính ngữ chuyên sâu và kỹ năng nghe trong phòng họp.',
      price: 3290000,
      originalPrice: 4500000,
      badge: 'Chuyên gia',
      orderIndex: 4,
    },
  });

  // 7. Create Lessons for Course N5 (Idempotent)
  let lesson1 = await prisma.lesson.findFirst({
    where: { courseId: courseN5.id, orderIndex: 1 },
  });
  if (!lesson1) {
    lesson1 = await prisma.lesson.create({
      data: {
        courseId: courseN5.id,
        title: 'Bài 01: Đại từ nhân xưng, Câu khẳng định & Chào hỏi cơ bản',
        summary: 'Khởi động với cấu trúc câu A は B です, trợ từ は, の, も và các đại từ nhân xưng.',
        orderIndex: 1,
        estimatedMinutes: 45,
        isFreePreview: true,
      },
    });
  }

  let lesson2 = await prisma.lesson.findFirst({
    where: { courseId: courseN5.id, orderIndex: 2 },
  });
  if (!lesson2) {
    lesson2 = await prisma.lesson.create({
      data: {
        courseId: courseN5.id,
        title: 'Bài 02: Đồ vật, Sở hữu cách và Chỉ thị từ これ, それ, あれ',
        summary: 'Học cách hỏi và chỉ định đồ vật trong không gian xung quanh.',
        orderIndex: 2,
        estimatedMinutes: 50,
        isFreePreview: true,
      },
    });
  }

  let lesson3 = await prisma.lesson.findFirst({
    where: { courseId: courseN5.id, orderIndex: 3 },
  });
  if (!lesson3) {
    lesson3 = await prisma.lesson.create({
      data: {
        courseId: courseN5.id,
        title: 'Bài 03: Vị trí không gian, Nơi chốn ここ, そこ, あそこ',
        summary: 'Hỏi đường, hỏi vị trí phòng ban, quầy tính tiền và giá cả đồ vật.',
        orderIndex: 3,
        estimatedMinutes: 45,
        isFreePreview: false,
      },
    });
  }

  // 8. Populate Core Learning Content for Lesson 1 & Level N5
  // 8.1. Vocabularies
  const vocabData = [
    {
      word: '私',
      readingHiragana: 'わたし',
      romaji: 'watashi',
      hanViet: 'TƯ',
      meaningVi: 'Tôi, bản thân tôi',
      exampleJp: '私はリンです。',
      exampleVi: 'Tôi là Hậu.',
      orderIndex: 1,
    },
    {
      word: '学生',
      readingHiragana: 'がくせい',
      romaji: 'gakusei',
      hanViet: 'HỌC SINH',
      meaningVi: 'Học sinh, sinh viên',
      exampleJp: 'アンさんは学生です。',
      exampleVi: 'Bạn An là học sinh.',
      orderIndex: 2,
    },
    {
      word: '先生',
      readingHiragana: 'せんせい',
      romaji: 'sensei',
      hanViet: 'TIÊN SINH',
      meaningVi: 'Thầy giáo, cô giáo, bác sĩ',
      exampleJp: 'ホウ先生は優しいです。',
      exampleVi: 'Thầy giáo Hậu rất hiền.',
      orderIndex: 3,
    },
    {
      word: '日本',
      readingHiragana: 'にほん',
      romaji: 'nihon',
      hanViet: 'NHẬT BẢN',
      meaningVi: 'Nước Nhật, Nhật Bản',
      exampleJp: '日本へ行きたいです。',
      exampleVi: 'Tôi muốn đi Nhật Bản.',
      orderIndex: 4,
    },
    {
      word: '日本語',
      readingHiragana: 'にほんご',
      romaji: 'nihongo',
      hanViet: 'NHẬT BẢN NGỮ',
      meaningVi: 'Tiếng Nhật',
      exampleJp: '日本語を勉強します。',
      exampleVi: 'Tôi học tiếng Nhật.',
      orderIndex: 5,
    },
    {
      word: '友達',
      readingHiragana: 'ともだち',
      romaji: 'tomodachi',
      hanViet: 'HỮU ĐẠT',
      meaningVi: 'Bạn bè',
      exampleJp: '田中さんは私の友達です。',
      exampleVi: 'Anh Tanaka là bạn của tôi.',
      orderIndex: 6,
    },
  ];

  const existingVocabCount = await prisma.vocabulary.count({ where: { lessonId: lesson1.id } });
  if (existingVocabCount === 0) {
    for (const v of vocabData) {
      const vocabRecord = await prisma.vocabulary.create({
        data: {
          lessonId: lesson1.id,
          ...v,
        },
      });

      // Create initial VocabularyProgress for student (if student created)
      if (student) {
        await prisma.vocabularyProgress.create({
          data: {
            userId: student.id,
            vocabularyId: vocabRecord.id,
            memoryLevel: v.orderIndex % 3 === 0 ? 3 : 1,
            repetitions: v.orderIndex % 3 === 0 ? 4 : 1,
            intervalDays: v.orderIndex % 3 === 0 ? 3 : 1,
          },
        });
      }
    }
  }

  // 8.2. Kanjis
  const kanjiList = [
    {
      character: '日',
      hanViet: 'NHẬT',
      onyomi: 'ニチ, ジツ',
      kunyomi: 'ひ, -び, -か',
      strokeCount: 4,
      radical: '日 (nhật)',
      strokeSvg: 'M 20 20 L 20 80 M 20 20 L 80 20 L 80 80 M 20 50 L 80 50 M 20 80 L 80 80',
      mnemonicStory: 'Chữ Nhật vẽ hình mặt trời hình tròn có vệt sáng ở giữa.',
      examplesJson: [
        { word: '日本', reading: 'にほん', meaning: 'Nhật Bản' },
        { word: '日曜日', reading: 'にちようび', meaning: 'Chủ nhật' },
        { word: '毎日', reading: 'まいにち', meaning: 'Mỗi ngày' },
      ],
    },
    {
      character: '本',
      hanViet: 'BẢN',
      onyomi: 'ホン',
      kunyomi: 'もと',
      strokeCount: 5,
      radical: '木 (mộc)',
      strokeSvg: 'M 50 15 L 50 85 M 20 35 L 80 35 M 50 35 L 25 70 M 50 35 L 75 70 M 35 60 L 65 60',
      mnemonicStory: 'Cây (Mộc) có một gạch đánh dấu ở gốc rễ, gốc rễ là cội bản, nguồn gốc của sách vở.',
      examplesJson: [
        { word: '本', reading: 'ほん', meaning: 'Quyển sách' },
        { word: '日本語', reading: 'にほんご', meaning: 'Tiếng Nhật' },
        { word: '本当', reading: 'ほんとう', meaning: 'Thật sự' },
      ],
    },
    {
      character: '学',
      hanViet: 'HỌC',
      onyomi: 'ガク',
      kunyomi: 'まな・ぶ',
      strokeCount: 8,
      radical: '子 (tử)',
      strokeSvg: 'M 30 20 L 35 35 M 50 15 L 50 35 M 70 20 L 65 35 M 20 40 L 80 40 L 75 55 M 50 55 L 50 85',
      mnemonicStory: 'Đứa trẻ (Tử) ngồi dưới mái nhà mở rộng trí tuệ chính là học tập.',
      examplesJson: [
        { word: '学生', reading: 'がくせい', meaning: 'Học sinh' },
        { word: '大学', reading: 'だいがく', meaning: 'Đại học' },
        { word: '学校', reading: 'がっこう', meaning: 'Trường học' },
      ],
    },
    {
      character: '生',
      hanViet: 'SINH',
      onyomi: 'セイ, ショウ',
      kunyomi: 'い・きる, う・まれる, なま',
      strokeCount: 5,
      radical: '生 (sinh)',
      strokeSvg: 'M 30 25 L 20 40 M 20 40 L 80 40 M 50 15 L 50 85 M 30 65 L 70 65 M 15 85 L 85 85',
      mnemonicStory: 'Mầm cây non đâm chồi vươn lên từ lòng đất tượng trưng cho sự sinh sôi, sức sống.',
      examplesJson: [
        { word: '先生', reading: 'せんせい', meaning: 'Thầy cô giáo' },
        { word: '誕生日', reading: 'たんじょうび', meaning: 'Ngày sinh nhật' },
        { word: '生活', reading: 'せいかつ', meaning: 'Sinh hoạt, cuộc sống' },
      ],
    },
  ];

  const existingKanjiCount = await prisma.kanji.count({ where: { lessonId: lesson1.id } });
  if (existingKanjiCount === 0) {
    for (const k of kanjiList) {
      await prisma.kanji.create({
        data: {
          lessonId: lesson1.id,
          ...k,
        },
      });
    }
  }

  // 8.3. Grammars
  const grammars = [
    {
      titlePattern: 'N1 は N2 です',
      meaningVi: 'N1 là N2',
      usageRules: 'Danh từ 1 + Trợ từ は (đọc là wa) + Danh từ 2 + です',
      explanation: 'Mẫu câu khẳng định cơ bản nhất trong tiếng Nhật, dùng để giới thiệu tên, nghề nghiệp, quốc tịch.',
      examplesJson: [
        { jp: '私[わたし]はアンです。', vi: 'Tôi là An.' },
        { jp: 'アンさんは学生[がくせい]です。', vi: 'Bạn An là học sinh.' },
      ],
    },
    {
      titlePattern: 'N1 は N2 じゃありません',
      meaningVi: 'N1 không phải là N2',
      usageRules: 'Danh từ 1 + は + Danh từ 2 + じゃありません / ではありません',
      explanation: 'Mẫu câu phủ định của です trong văn nói thường ngày.',
      examplesJson: [
        { jp: '私[わたし]は先生[せんせい]じゃありません。', vi: 'Tôi không phải là giáo viên.' },
        { jp: '田中[たなか]さんは日本人[にほんじん]じゃありません。', vi: 'Anh Tanaka không phải là người Nhật.' },
      ],
    },
    {
      titlePattern: 'Câu hỏi: ~ですか',
      meaningVi: 'Có phải là ~ không?',
      usageRules: 'Đặt trợ từ か ở cuối câu khẳng định để biến thành câu hỏi nghi vấn.',
      explanation: 'Không cần đổi trật tự từ trong câu, chỉ cần thêm か và lên giọng ở cuối câu.',
      examplesJson: [
        { jp: 'あなた は 学生[がくせい] ですか。', vi: 'Bạn có phải là học sinh không?' },
        { jp: 'はい、学生[がくせい]です。/ いいえ、学生[がくせい]じゃありません。', vi: 'Vâng, tôi là học sinh. / Không, tôi không phải học sinh.' },
      ],
    },
  ];

  const existingGrammarCount = await prisma.grammar.count({ where: { lessonId: lesson1.id } });
  if (existingGrammarCount === 0) {
    for (const g of grammars) {
      await prisma.grammar.create({
        data: {
          lessonId: lesson1.id,
          ...g,
        },
      });
    }
  }

  // 8.4. Reading
  const existingReadingCount = await prisma.reading.count({ where: { lessonId: lesson1.id } });
  if (existingReadingCount === 0) {
    await prisma.reading.create({
      data: {
        lessonId: lesson1.id,
        title: 'Bài Đọc 01: Giới thiệu bản thân của Hậu (自己紹介)',
        contentJp: 'はじめまして。私[わたし]の名[な]前[まえ]はリンです。ベトナム人[じん]です。日本語[にほんご]の先生[せんせい]です。趣味[しゅみ]は読書[どくしょ]と旅行[りょこう]です。どうぞよろしくお願[ねが]いします。',
        contentVi: 'Rất vui được gặp bạn. Tên tôi là Hậu. Tôi là người Việt Nam. Tôi là giáo viên dạy tiếng Nhật. Sở thích của tôi là đọc sách và du lịch. Rất mong được sự giúp đỡ của bạn.',
        vocabularyNotes: 'はじめまして (Lần đầu gặp mặt); なまえ (Tên); しゅみ (Sở thích); どうぞよろしく (Rất mong được giúp đỡ)',
      },
    });
  }

  // 8.5. Listening
  const existingListeningCount = await prisma.listening.count({ where: { lessonId: lesson1.id } });
  if (existingListeningCount === 0) {
    await prisma.listening.create({
      data: {
        lessonId: lesson1.id,
        title: 'Hội thoại chào hỏi tại công ty Nhật Bản',
        audioUrl: 'https://example.com/audio/lesson1-greeting.mp3',
        durationSeconds: 120,
        transcriptJp: 'A: おはようございます、田中さん。\nB: あ、リンさん、おはようございます。今日もよろしくお願いします。',
        transcriptVi: 'A: Chào buổi sáng anh Tanaka.\nB: A, chào buổi sáng thầy Hậu. Hôm nay cũng rất mong được cô giúp đỡ nhé.',
      },
    });
  }

  // 8.6. Dictation
  const existingExerciseCount = await prisma.exercise.count({ where: { lessonId: lesson1.id } });
  if (existingExerciseCount === 0) {
    const dictationExercise = await prisma.exercise.create({
      data: {
        lessonId: lesson1.id,
        type: ExerciseType.DICTATION,
        title: 'Chép chính tả: Chào hỏi và giới thiệu nghề nghiệp',
        instructions: 'Nghe đoạn âm thanh ngắn và gõ chính xác các ký tự tiếng Nhật bạn nghe được.',
      },
    });

    await prisma.question.create({
      data: {
        exerciseId: dictationExercise.id,
        questionText: 'わたしのなまえはリンです。',
        explanation: 'Tôi tên là Hậu. Câu giới thiệu bản thân cơ bản.',
        optionsJson: ['わたしのなまえはリンです。'],
        correctAnswer: 0,
      },
    });
  }

  // 8.7. Learning Progress for Student (if student created)
  if (student) {
    const existingProg = await prisma.learningProgress.findFirst({
      where: { userId: student.id, lessonId: lesson1.id },
    });
    if (!existingProg) {
      await prisma.learningProgress.create({
        data: {
          userId: student.id,
          lessonId: lesson1.id,
          status: ProgressStatus.IN_PROGRESS,
          progressPercent: 65,
        },
      });
    }
  }

  console.log('🎉 Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
