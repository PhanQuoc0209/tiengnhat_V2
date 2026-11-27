export interface TeacherProfile {
  name: string;
  japaneseName: string;
  title: string;
  credentials: string[];
  bio: string;
  quote: string;
  stats: { label: string; value: string }[];
  socials: {
    facebook?: string;
    zalo?: string;
    youtube?: string;
    email: string;
    phone: string;
  };
}

export interface JLPTLevelInfo {
  code: "N5" | "N4" | "N3" | "N2";
  title: string;
  tagline: string;
  description: string;
  color: string;
  targetAudience: string;
  duration: string;
  vocabularyCount: number;
  kanjiCount: number;
  grammarPointsCount: number;
  outcomes: string[];
  curriculumHighlights: {
    module: string;
    details: string;
  }[];
}

export interface CourseItem {
  id: string;
  slug: string;
  level: "N5" | "N4" | "N3" | "N2";
  title: string;
  subtitle: string;
  description: string;
  lessonsCount: number;
  hoursCount: number;
  badge?: string;
  price: number;
  originalPrice: number;
  featured: boolean;
  learningOutcomes: string[];
  targetLearners: string[];
  requirements: string[];
  chapters: {
    title: string;
    lessons: string[];
  }[];
}

export interface Testimonial {
  id: string;
  name: string;
  avatarText: string;
  targetLevel: string;
  score?: string;
  jobOrSchool: string;
  content: string;
}

export interface FAQItem {
  question: string;
  answer: string;
  category: "course" | "methodology" | "schedule";
}

export const teacherData: TeacherProfile = {
  name: "Hậu Huỳnh",
  japaneseName: "ホウ先生 (Hau Sensei)",
  title: "Đội ngũ giảng dạy tiếng Nhật chuyên sâu 8+ năm kinh nghiệm",
  credentials: [],
  bio: "Tôi tin rằng học tiếng Nhật không phải là cuộc chiến ghi nhớ hàng ngàn ký tự khô khan, mà là hành trình thấu hiểu một hệ tư duy mới. Mỗi chữ Kanji đều mang trong mình một câu chuyện, mỗi cấu trúc ngữ pháp đều phản ánh sự tinh tế trong văn hóa giao tiếp của người Nhật. Nền tảng học tập này được tôi xây dựng dành riêng cho các học viên của mình — nơi bạn học sâu, nhớ lâu và thực sự sử dụng được tiếng Nhật trong công việc và cuộc sống.",
  quote: "“Đừng học tiếng Nhật để chỉ thi đỗ chứng chỉ. Hãy học để chạm vào một nền văn hóa và mở ra những cánh cửa cơ hội mới.”",
  stats: [
    { label: "Học viên đỗ JLPT N5-N2", value: "94.8%" },
    { label: "Đội ngũ giảng dạy", value: "8+ Năm" },
    { label: "Học viên được kèm cặp", value: "2,400+" },
    { label: "Video bài giảng độc quyền", value: "350+ Giờ" },
  ],
  socials: {
    facebook: "https://facebook.com",
    zalo: "https://zalo.me",
    youtube: "https://youtube.com",
    email: "sensei.hauhuynh.nihongo@gmail.com",
    phone: "0988 123 456",
  },
};

export const jlptLevelsData: JLPTLevelInfo[] = [
  {
    code: "N5",
    title: "JLPT N5 — Khởi Đầu Vững Chắc",
    tagline: "Nền móng phát âm chuẩn, bảng chữ cái và giao tiếp cơ bản thường ngày",
    description: "Cấp độ nhập môn dành cho người mới bắt đầu. Giúp bạn làm chủ trọn vẹn bảng chữ cái Hiragana, Katakana, quy tắc biến âm, 120 Kanji căn bản và các mẫu câu sinh hoạt hàng ngày.",
    color: "#B99B62",
    targetAudience: "Người mới bắt đầu học tiếng Nhật từ con số 0 hoặc đã học nhưng bị mất gốc.",
    duration: "2 - 3 Tháng (120 giờ học)",
    vocabularyCount: 800,
    kanjiCount: 120,
    grammarPointsCount: 60,
    outcomes: [
      "Đọc và viết thành thạo bảng chữ cái Hiragana, Katakana và biến âm",
      "Ghi nhớ 120 chữ Kanji nền tảng thông qua hình ảnh liên tưởng độc quyền",
      "Tự tin giới thiệu bản thân, mua sắm, hỏi đường, đặt đồ ăn tại Nhật",
      "Đạt điểm số 140+ trong kỳ thi JLPT N5 chính thức",
    ],
    curriculumHighlights: [
      { module: "Bảng chữ cái & Ngữ âm", details: "Luyện phát âm chuẩn Tokyo, quy tắc âm ngắt, trường âm, ảo âm." },
      { module: "Từ vựng & Đời sống", details: "25 chủ đề xoay quanh cuộc sống hàng ngày tại Nhật." },
      { module: "Kanji Tượng Hình N5", details: "120 chữ Hán căn bản phân loại theo bộ thủ và nguồn gốc tranh vẽ." },
      { module: "Ngữ pháp Minna no Nihongo", details: "25 bài ngữ pháp cốt lõi kết hợp bài tập phản xạ đặt câu." },
    ],
  },
  {
    code: "N4",
    title: "JLPT N4 — Nâng Tầm Giao Tiếp",
    tagline: "Làm chủ các thể động từ biến hóa và câu ghép diễn đạt tự nhiên",
    description: "Bước đệm quan trọng để thoát khỏi trình độ sơ cấp. Nắm vững thể bị động, sai khiến, điều kiện, tôn kính ngữ cơ bản và phản xạ hội thoại linh hoạt.",
    color: "#A5874E",
    targetAudience: "Đã hoàn thành N5 hoặc nắm được 25 bài sơ cấp, muốn học tiếp lên N4.",
    duration: "3 - 4 Tháng (180 giờ học)",
    vocabularyCount: 1200,
    kanjiCount: 200,
    grammarPointsCount: 80,
    outcomes: [
      "Thành thạo tất cả các thể động từ: thể て, thể ない, thể từ điển, thể khả năng, thể ý định",
      "Đọc hiểu các đoạn văn ngắn về sinh hoạt thường nhật, thông báo, biển báo tại Nhật",
      "Nghe hiểu các đoạn hội thoại giao tiếp thường gặp với tốc độ người bản xứ nói chậm",
      "Đủ điều kiện tham gia các chương trình thực tập sinh, du học sinh và việc làm cơ bản",
    ],
    curriculumHighlights: [
      { module: "Hệ thống thể động từ biến hóa", details: "Bản đồ tư duy liên kết các thể động từ giúp không bao giờ nhầm lẫn." },
      { module: "Kanji Chuyên sâu N4", details: "200 chữ Hán ghép từ vựng thực tế và kỹ năng đọc lướt." },
      { module: "Ngữ pháp nâng cao 26-50", details: "Biểu đạt lý do, mong muốn, cho nhận, giả định và lời khuyên." },
      { module: "Nghe hiểu & Chép chính tả", details: "Luyện tai với giọng thu chuẩn đài NHK và đề thi thật." },
    ],
  },
  {
    code: "N3",
    title: "JLPT N3 — Bứt Phá Trung Cấp",
    tagline: "Chiếc chìa khóa vàng mở ra cơ hội làm việc trong môi trường Nhật Bản",
    description: "Cấp độ phân hóa rõ rệt nhất. Chuyển đổi từ câu đơn sang diễn đạt logic đa tầng, đọc hiểu bài văn nghị luận xã hội và giao tiếp tự tin nơi công sở.",
    color: "#8E723D",
    targetAudience: "Đã hoàn thành N4, muốn đạt mốc N3 để xin việc làm tiếng Nhật, kỹ sư, phiên dịch viên.",
    duration: "4 - 5 Tháng (250 giờ học)",
    vocabularyCount: 1800,
    kanjiCount: 350,
    grammarPointsCount: 110,
    outcomes: [
      "Đọc hiểu báo chí cơ bản, bài viết blog, tiểu luận và tài liệu làm việc hàng ngày",
      "Nắm chắc 350 Kanji trung cấp và khả năng đoán nghĩa từ vựng chuyên ngành",
      "Diễn đạt ý kiến cá nhân mạch lạc, phản biện và trao đổi công việc bằng tiếng Nhật",
      "Chinh phục chứng chỉ JLPT N3 với điểm số cao từ 130/180",
    ],
    curriculumHighlights: [
      { module: "Ngữ pháp Shinkanzen Master N3", details: "110 mẫu câu trung cấp phân loại theo ngữ cảnh và sắc thái tinh tế." },
      { module: "Đọc hiểu tốc độ", details: "Chiến thuật bẫy câu hỏi tác giả, tìm keyword và phân tích logic đoạn văn." },
      { module: "Kanji & Từ vựng theo nhóm nghĩa", details: "Ghi nhớ từ vựng qua tiếp đầu ngữ, tiếp vị ngữ và từ đồng nghĩa." },
      { module: "Luyện đề thực chiến bấm giờ", details: "Bộ đề mô phỏng chuẩn format đề thi thật các năm." },
    ],
  },
  {
    code: "N2",
    title: "JLPT N2 — Đỉnh Cao Chuyên Nghiệp",
    tagline: "Làm chủ tiếng Nhật học thuật, đàm phán thương mại và môi trường chuyên gia",
    description: "Cấp độ tiêu chuẩn của các công ty đa quốc gia và tập đoàn lớn. Đọc hiểu sâu các bài xã luận, kinh tế, triết lý sống và giao tiếp đàm phán chuyên nghiệp.",
    color: "#725B30",
    targetAudience: "Học viên đã có N3 vững vàng, định hướng làm việc chuyên nghiệp, thông dịch viên hoặc định cư Nhật.",
    duration: "5 - 6 Tháng (300 giờ học)",
    vocabularyCount: 2500,
    kanjiCount: 500,
    grammarPointsCount: 130,
    outcomes: [
      "Nghe hiểu tin tức thời sự NHK, phóng sự, cuộc họp doanh nghiệp và hội thảo chuyên môn",
      "Đọc hiểu phê bình, xã luận phức tạp với vốn từ vựng phong phú và trừu tượng",
      "Sử dụng thuần thục kính ngữ thương mại (Keigo) trong giao dịch khách hàng",
      "Tự tin ứng tuyển các vị trí BrSE, Comtor, Quản lý dự án với mức thu nhập vượt trội",
    ],
    curriculumHighlights: [
      { module: "Ngữ pháp cao cấp N2", details: "Hệ thống ngữ pháp mang tính văn viết, trang trọng và logic cao." },
      { module: "Kanji Thượng cấp & Đọc hiểu Trường văn", details: "Xử lý các bài đọc dài 1000 chữ trong thời gian ngắn nhất." },
      { module: "Nghe hiểu phản xạ thông tin nhanh", details: "Kỹ năng take note nhanh dạng bài hội thoại tổng hợp và xử lý tình huống." },
      { module: "Bộ đề tuyển chọn 10 năm", details: "Giải mã bẫy đề thi và phương pháp phân bổ thời gian phòng thi tối ưu." },
    ],
  },
];

export const coursesData: CourseItem[] = [
  {
    id: "c0000000-0000-4000-8000-000000000005",
    slug: "khoa-hoc-tieng-nhat-n5-nhap-mon-toan-dien",
    level: "N5",
    title: "Khóa Học Tiếng Nhật N5: Nhập Môn Toàn Diện",
    subtitle: "Xây dựng gốc rễ vững chắc từ phát âm, chữ viết đến 25 bài sơ cấp chuẩn mực",
    description: "Khóa học được thiết kế tỉ mỉ bởi Thầy Hậu Huỳnh nhằm giúp người học xóa tan nỗi sợ tiếng Nhật. Bạn sẽ được học bảng chữ cái qua phương pháp ghi nhớ hình ảnh, 120 Kanji câu chuyện, toàn bộ ngữ pháp 25 bài Minna no Nihongo với bài tập phản xạ có chấm điểm tự động.",
    lessonsCount: 50,
    hoursCount: 65,
    badge: "Bán chạy nhất",
    price: 1890000,
    originalPrice: 2800000,
    featured: true,
    learningOutcomes: [
      "Làm chủ 2 bảng chữ cái Hiragana & Katakana chỉ sau 5 ngày",
      "Ghi nhớ 800 từ vựng và 120 chữ Hán qua Flashcard lặp lại ngắt quãng",
      "Thành thạo 60 mẫu ngữ pháp nền tảng và cách chia thể căn bản",
      "Tự tin giao tiếp chào hỏi, mua sắm, sở thích trong đời sống hàng ngày",
      "Cam kết đỗ JLPT N5 sau khóa học",
    ],
    targetLearners: [
      "Người mới bắt đầu học tiếng Nhật, chưa biết gì về bảng chữ cái",
      "Người đã tự học nhưng dễ nản, mất phương hướng và thiếu người sửa lỗi",
      "Người chuẩn bị sang Nhật du học, làm việc cần trang bị tiếng Nhật cấp tốc",
    ],
    requirements: [
      "Không yêu cầu kiến thức tiếng Nhật trước đó",
      "Dành 45 - 60 phút mỗi ngày để học và luyện tập trên nền tảng",
    ],
    chapters: [
      {
        title: "Chương 1: Khởi động & Làm chủ Bảng chữ cái",
        lessons: [
          "Bài 01: Nhập môn phát âm tiếng Nhật & Hiragana Hàng A, Ka, Sa",
          "Bài 02: Hiragana Hàng Ta, Na, Ha, Ma, Ya, Ra, Wa & Âm ngắt",
          "Bài 03: Quy tắc Biến âm, Bán biến âm và Ảo âm trong Hiragana",
          "Bài 04: Làm chủ Bảng chữ cái Katakana qua hình ảnh vui",
          "Bài 05: Kiểm tra toàn diện 2 bảng chữ cái & Kỹ năng gõ bàn phím tiếng Nhật",
        ],
      },
      {
        title: "Chương 2: 25 Bài Ngữ Pháp & Từ Vựng Nền Tảng",
        lessons: [
          "Bài 06 - 10: Đại từ nhân xưng, Câu khẳng định/phủ định, Sở hữu cách và Số đếm",
          "Bài 11 - 15: Vị trí không gian, Động từ chuyển động, Hành động thường nhật",
          "Bài 16 - 20: Tính từ Đuôi い và Đuôi な, So sánh, Sở thích và Mong muốn",
          "Bài 21 - 25: Hệ thống thể て, thể ない, thể từ điển và các ứng dụng thực tế",
        ],
      },
      {
        title: "Chương 3: Kanji Tượng Hình N5 & Luyện Đề Thi Thử",
        lessons: [
          "Bài 26 - 30: 120 Chữ Hán căn bản phân loại theo bộ thủ thiên nhiên & con người",
          "Bài 31 - 35: Luyện kỹ năng Đọc hiểu văn bản ngắn và Bẫy câu hỏi",
          "Bài 36 - 40: Luyện Nghe hiểu giọng chuẩn đài NHK và đề thi mẫu JLPT N5",
        ],
      },
    ],
  },
  {
    id: "c0000000-0000-4000-8000-000000000004",
    slug: "khoa-hoc-tieng-nhat-n4-tang-toc-giao-tiep",
    level: "N4",
    title: "Khóa Học Tiếng Nhật N4: Tăng Tốc & Phản Xạ Giao Tiếp",
    subtitle: "Chinh phục toàn bộ các thể động từ biến hóa và câu ghép tự nhiên",
    description: "Nối tiếp thành công của N5, khóa học N4 trang bị cho bạn hệ thống thể động từ hoàn chỉnh (khả năng, ý định, bị động, sai khiến, cho nhận). Kèm theo hệ thống 200 Kanji và bài tập chép chính tả Dictation giúp bạn nghe đâu hiểu đó.",
    lessonsCount: 50,
    hoursCount: 75,
    badge: "Được yêu thích",
    price: 2290000,
    originalPrice: 3200000,
    featured: true,
    learningOutcomes: [
      "Thành thạo chia và ứng dụng 8 thể động từ phức tạp không cần suy nghĩ",
      "Làm chủ 1,200 từ vựng và 200 Kanji trung sơ cấp",
      "Đọc hiểu trôi chảy các văn bản thông báo, email công việc cơ bản",
      "Tự tin diễn đạt cảm xúc, nguyên nhân, dự đoán và lời khuyên",
      "Đạt điểm số 130+ trong kỳ thi JLPT N4",
    ],
    targetLearners: [
      "Học viên đã học xong N5 hoặc tương đương 25 bài Minna",
      "Học viên nắm ngữ pháp N4 nhưng chưa nghe nói và phản xạ được",
    ],
    requirements: [
      "Đã nắm chắc kiến thức N5 cơ bản",
      "Có máy tính hoặc điện thoại kết nối internet để luyện tập",
    ],
    chapters: [
      {
        title: "Chương 1: Động từ Thể Khả năng, Thể Ý định & Cho nhận",
        lessons: [
          "Bài 01 - 05: Thể khả năng (可能形) và các mẫu câu ứng dụng",
          "Bài 06 - 10: Thể ý định (意向形) và lập kế hoạch tương lai",
          "Bài 11 - 15: Hành vi Cho và Nhận (あげる, もらう, くれる)",
        ],
      },
      {
        title: "Chương 2: Thể Bị Động, Sai Khiến & Kính Ngữ Cơ Bản",
        lessons: [
          "Bài 16 - 20: Thể Bị động (受身形) trong các tình huống phiền toái",
          "Bài 21 - 25: Thể Sai khiến (使役形) và Bị động sai khiến",
          "Bài 26 - 30: Kính ngữ Tôn kính ngữ (尊敬語) & Khiêm nhường ngữ (謙譲語)",
        ],
      },
      {
        title: "Chương 3: Đọc Hiểu, Nghe Dictation & Luyện Đề N4",
        lessons: [
          "Bài 31 - 35: 200 Kanji N4 qua câu chuyện logic",
          "Bài 36 - 40: Kỹ thuật xử lý bài Đọc hiểu N4 trong 15 phút",
          "Bài 41 - 50: Giải chi tiết 5 bộ đề thi JLPT N4 các năm",
        ],
      },
    ],
  },
  {
    id: "c0000000-0000-4000-8000-000000000003",
    slug: "khoa-hoc-tieng-nhat-n3-chinh-phuc-trung-cap",
    level: "N3",
    title: "Khóa Học Tiếng Nhật N3: Bứt Phá Trung Cấp Toàn Diện",
    subtitle: "Chìa khóa chuyển hóa tư duy từ câu đơn sang diễn đạt logic chuyên nghiệp",
    description: "Khóa học N3 trọng điểm giúp bạn vượt qua giai đoạn chững lại phổ biến nhất của người học tiếng Nhật. Giáo trình độc quyền tinh gọn 110 mẫu ngữ pháp tương đồng, 350 Kanji theo nhóm nghĩa, phân tích bẫy đọc hiểu và video bài giảng có phụ đề song ngữ trực quan.",
    lessonsCount: 60,
    hoursCount: 90,
    badge: "Trọng tâm",
    price: 2890000,
    originalPrice: 4200000,
    featured: true,
    learningOutcomes: [
      "Nắm trọn 110 mẫu ngữ pháp N3 và phân biệt rõ các sắc thái câu tương đồng",
      "Sở hữu vốn 1,800 từ vựng và 350 Kanji trung cấp",
      "Kỹ năng xử lý bài Đọc hiểu trung văn và đoản văn theo phương pháp skimming/scanning",
      "Nghe hiểu đoạn hội thoại văn phòng và đời sống thường nhật tốc độ bản xứ",
      "Đạt chứng chỉ JLPT N3 phục vụ chuyển việc, nâng lương, thi kỹ sư",
    ],
    targetLearners: [
      "Học viên đã hoàn thành N4 muốn nâng cấp trình độ lên trung cấp",
      "Học viên thi trượt N3 muốn tổng ôn có hệ thống và lấp lỗ hổng kiến thức",
    ],
    requirements: ["Nắm chắc toàn bộ kiến thức N4"],
    chapters: [
      {
        title: "Chương 1: 110 Mẫu Ngữ Pháp N3 Phân Biệt Sắc Thái",
        lessons: [
          "Bài 01 - 10: Nhóm ngữ pháp chỉ Thời gian, Trình tự và Sự thay đổi",
          "Bài 11 - 20: Nhóm ngữ pháp chỉ Nguyên nhân, Kết quả và Mục đích",
          "Bài 21 - 30: Nhóm ngữ pháp chỉ Điều kiện, Nhượng bộ và Phạm vi",
        ],
      },
      {
        title: "Chương 2: 350 Kanji & 1800 Từ Vựng Chủ Điểm",
        lessons: [
          "Bài 31 - 40: Từ vựng & Kanji Công sở, Giao tiếp công việc",
          "Bài 41 - 50: Từ vựng & Kanji Xã hội, Môi trường, Tin tức",
        ],
      },
      {
        title: "Chương 3: Chiến Thuật Đọc Hiểu, Nghe Hiểu & Đề Thi Mẫu",
        lessons: [
          "Bài 51 - 55: Bí quyết tìm câu chủ đề và từ nối trong bài đọc N3",
          "Bài 56 - 60: Giải chi tiết 10 đề thi thật N3 với phân tích bẫy đáp án",
        ],
      },
    ],
  },
  {
    id: "c0000000-0000-4000-8000-000000000002",
    slug: "khoa-hoc-tieng-nhat-n2-cao-cap-thuong-mai",
    level: "N2",
    title: "Khóa Học Tiếng Nhật N2: Chinh Phục Thượng Cấp",
    subtitle: "Làm chủ tiếng Nhật học thuật, đàm phán thương mại và môi trường chuyên gia",
    description: "Khóa học cao cấp nhất trong lộ trình, đồng hành cùng Thầy Hậu để chinh phục cột mốc N2 — tấm vé thông hành vào các tập đoàn Nhật Bản hàng đầu. Học sâu ngữ pháp sắc thái biểu cảm, trường văn đọc hiểu 1000 từ và kỹ năng take note nghe hiểu chuyên sâu.",
    lessonsCount: 70,
    hoursCount: 110,
    badge: "Chuyên sâu",
    price: 3490000,
    originalPrice: 4900000,
    featured: true,
    learningOutcomes: [
      "Làm chủ 130 cấu trúc ngữ pháp N2 mang tính văn phong trang trọng, học thuật",
      "Tích lũy 2,500 từ vựng chuyên sâu và 500 chữ Hán khó",
      "Xử lý nhanh chóng các bài đọc hiểu dài (Trường văn) và bài đọc so sánh",
      "Nghe hiểu tin tức thời sự NHK, cuộc họp thương mại và trao đổi chuyên gia",
      "Tự tin ứng tuyển các vị trí kỹ sư cao cấp, BrSE, Comtor với mức lương nghìn đô",
    ],
    targetLearners: [
      "Học viên đã có chứng chỉ N3 vững vàng",
      "Người làm việc trong doanh nghiệp Nhật muốn nâng tầm khả năng đàm phán và soạn thảo văn bản",
    ],
    requirements: ["Đạt trình độ N3 thực chất"],
    chapters: [
      {
        title: "Chương 1: Hệ Thống 130 Cấu Trúc Ngữ Pháp N2",
        lessons: [
          "Bài 01 - 15: Cấu trúc biểu thị Quan hệ nhân quả & Trạng thái phức hợp",
          "Bài 16 - 30: Cấu trúc biểu thị Tình cảm, Phán đoán và Nhượng bộ văn viết",
        ],
      },
      {
        title: "Chương 2: 500 Kanji Thượng Cấp & Phân Tích Trường Văn",
        lessons: [
          "Bài 31 - 45: Kanji trừu tượng và từ đồng âm khác nghĩa",
          "Bài 46 - 55: Kỹ năng đọc hiểu bài xã luận, kinh tế, tâm lý học",
        ],
      },
      {
        title: "Chương 3: Luyện Đề Chuyên Sâu & Giải Bẫy Phòng Thi",
        lessons: [
          "Bài 56 - 65: Nghe hiểu phản xạ nhanh dạng bài tìm phản ứng đúng và tóm tắt ý",
          "Bài 66 - 70: Tổng duyệt 8 bộ đề thi N2 chuẩn form JLPT quốc tế",
        ],
      },
    ],
  },
];

export const learningFeatures = [
  {
    icon: "BookOpen",
    title: "Từ Vựng & Flashcard SRS",
    description: "Hệ thống thẻ ghi nhớ thông minh tự động nhắc lại những từ bạn hay quên theo chu kỳ Spaced Repetition khoa học.",
    badge: "Thuật toán SRS",
  },
  {
    icon: "PenTool",
    title: "Kanji & Thứ Tự Nét Vẽ",
    description: "Giải mã nguồn gốc chữ Hán qua tranh vẽ tượng hình, hướng dẫn chi tiết từng nét bút chuẩn mực và ví dụ ghép từ thực tế.",
    badge: "Tượng hình",
  },
  {
    icon: "GraduationCap",
    title: "Ngữ Pháp Ứng Dụng",
    description: "Giải thích tường tận cấu trúc, hoàn cảnh sử dụng và sắc thái tinh tế trong từng câu văn, kèm ví dụ có phiên âm Furigana.",
    badge: "Thực chiến",
  },
  {
    icon: "Eye",
    title: "Đọc Hiểu Phân Tầng",
    description: "Phương pháp phân tích câu dài, tìm từ khóa then chốt và loại trừ bẫy đáp án một cách nhanh gọn, chính xác.",
    badge: "Kỹ thuật Skimming",
  },
  {
    icon: "Headphones",
    title: "Nghe Hiểu & Transcript",
    description: "Trình nghe audio chuyên dụng hỗ trợ điều chỉnh tốc độ, ẩn/hiện transcript tiếng Nhật và bản dịch tiếng Việt song hành.",
    badge: "Chuẩn giọng Tokyo",
  },
  {
    icon: "Keyboard",
    title: "Chép Chính Tả (Dictation)",
    description: "Luyện tai và tay đồng thời: Nghe từng câu ngắn, gõ lại tiếng Nhật và được hệ thống phân tích lỗi sai ký tự tức thì.",
    badge: "Phản xạ nhanh",
  },
  {
    icon: "Video",
    title: "Video Phụ Đề Song Ngữ",
    description: "Video bài giảng chất lượng cao với phụ đề Nhật - Việt đồng bộ theo từng giây, nhấp vào từ vựng để xem nghĩa tức thì.",
    badge: "Độc quyền",
  },
  {
    icon: "CheckCircle2",
    title: "Luyện Đề Bấm Giờ Thi Thử",
    description: "Ngân hàng đề thi bám sát cấu trúc đề JLPT thực tế, chấm điểm tự động và kèm lời giải chi tiết của Sensei.",
    badge: "Chuẩn JLPT",
  },
];

export const testimonialsData: Testimonial[] = [
  {
    id: "test-1",
    name: "Trần Minh Quân",
    avatarText: "MQ",
    targetLevel: "JLPT N2 (Đạt 148/180)",
    jobOrSchool: "Kỹ sư Cầu nối (BrSE) tại FPT Japan",
    content: "Trước khi học Thầy Hậu, mình rất sợ phần Đọc hiểu N2 vì bài dài và nhiều từ trừu tượng. Phương pháp đọc phân tầng và giải bẫy của Cô thực sự là cứu cánh. Mình tăng từ 19 điểm đọc hiểu lên 46 điểm chỉ sau 4 tháng rèn luyện!",
  },
  {
    id: "test-2",
    name: "Lê Thị Thảo Trang",
    avatarText: "TT",
    targetLevel: "JLPT N3 (Đạt 156/180)",
    jobOrSchool: "Nhân viên Xuất nhập khẩu, Hải Phòng",
    content: "Website của Thầy Hậu có tính năng chép chính tả và phụ đề song ngữ cực kỳ tiện lợi. Mình tranh thủ học trên điện thoại mỗi giờ nghỉ trưa. Kiến thức được hệ thống hóa mạch lạc, không bị ôm đồm quá tải như khi mình tự mò mẫm.",
  },
  {
    id: "test-3",
    name: "Hoàng Nhật Anh",
    avatarText: "NA",
    targetLevel: "JLPT N4 (Đạt 162/180)",
    jobOrSchool: "Sinh viên ĐH Bách Khoa Hà Nội",
    content: "Em bắt đầu học N4 từ con số gần như mất gốc sau kỳ thi N5 chật vật. Nhờ hệ thống Flashcard SRS và video bài giảng của Thầy Hậu, các thể động từ biến hóa khó nhớ như Bị động sai khiến đã trở nên cực kỳ dễ hiểu.",
  },
];

export const faqsData: FAQItem[] = [
  {
    category: "course",
    question: "Khóa học này phù hợp với ai và hình thức học như thế nào?",
    answer: "Khóa học phù hợp với mọi học viên từ người mới bắt đầu (N5) đến người muốn làm chủ trung thượng cấp (N4, N3, N2). Học viên sẽ học trực tuyến trên nền tảng với hệ thống video bài giảng chất lượng cao, flashcard tương tác, bài tập chấm điểm tự động và được Thầy Hậu trực tiếp giải đáp thắc mắc.",
  },
  {
    category: "schedule",
    question: "Tôi có thể xem lại bài giảng sau khi hoàn thành không?",
    answer: "Có! Bạn được quyền truy cập toàn bộ tài liệu, video bài giảng, hệ thống flashcard và ngân hàng đề thi không giới hạn số lần trong suốt thời hạn tài khoản học tập của mình (tối thiểu 12 đến 24 tháng tùy gói học).",
  },
  {
    category: "methodology",
    question: "Nếu trong quá trình học gặp câu khó, tôi sẽ được ai hỗ trợ?",
    answer: "Khác với các nền tảng tự học đại trà không có người phụ trách, tại đây bạn được hỗ trợ trực tiếp bởi Thầy Hậu Huỳnh qua nhóm học tập riêng và khu vực bình luận dưới mỗi bài giảng.",
  },
  {
    category: "course",
    question: "Tôi có được cấp tài liệu hoặc file sách PDF không?",
    answer: "Mỗi khóa học đều đi kèm trọn bộ giáo trình PDF độc quyền, sổ tay Kanji câu chuyện, bảng tổng hợp ngữ pháp và file nghe chất lượng cao do Sensei biên soạn.",
  },
];
