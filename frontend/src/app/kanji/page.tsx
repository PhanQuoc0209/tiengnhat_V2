"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import {
  Sparkles,
  Lock,
  Unlock,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Volume2,
  Check,
  X,
  Play,
  Pause,
  Layers,
  BookOpen,
  Brain,
  PenTool,
  Grid,
  FileText,
  Gamepad2,
  Eye,
  EyeOff,
  Flame,
  Search,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Settings,
  ArrowRight,
  Maximize2,
  Crown,
  Phone,
  LogIn
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useEnrollments } from "@/hooks/useEnrollments";
import { SubscriptionModal } from "@/components/SubscriptionModal";

const COURSE_SLUG_MAP: Record<string, string> = {
  BOTHU: "khoa-hoc-tieng-nhat-n5-nhap-mon-toan-dien",
  N5: "khoa-hoc-tieng-nhat-n5-nhap-mon-toan-dien",
  N4: "khoa-hoc-tieng-nhat-n4-tang-toc-giao-tiep",
  N3: "khoa-hoc-tieng-nhat-n3-chinh-phuc-trung-cap",
  N2: "khoa-hoc-tieng-nhat-n2-cao-cap-thuong-mai",
};

// =========================================================================
// DATA STRUCTURES
// =========================================================================

export interface KanjiChar {
  id: string;
  char: string;
  hanViet: string;
  meaning: string;
  onyomi?: string;
  kunyomi?: string;
  strokes?: number;
  mnemonic?: string;
  sampleWords?: { word: string; reading: string; meaning: string }[];
}

export interface LessonData {
  lessonNum: number;
  title: string;
  countDesc: string;
  characters: KanjiChar[];
}

export interface CourseData {
  id: "BOTHU" | "N5" | "N4" | "N3" | "N2";
  title: string;
  code?: string;
  subtitle: string;
  stats: string;
  iconText: string;
  badge: string;
  colorScheme: {
    bg: string;
    border: string;
    text: string;
    iconBg: string;
    ribbon: string;
  };
  lessons: LessonData[];
}

// 13 BÀI BỘ THỦ CHUẨN 130 BỘ (ẢNH 1, 2, 3)
const RADICAL_LESSONS: LessonData[] = [
  {
    lessonNum: 1,
    title: "Bài 1",
    countDesc: "10 bộ",
    characters: [
      { id: "r-1", char: "一", hanViet: "NHẤT", meaning: "Số một, duy nhất, toàn bộ", strokes: 1, mnemonic: "Một vạch ngang biểu thị sự khởi đầu của vạn vật.", sampleWords: [{ word: "一日", reading: "ついたち / いちにち", meaning: "Ngày mồng một / 1 ngày" }] },
      { id: "r-2", char: "丨", hanViet: "CỔN", meaning: "Nét sổ đứng thẳng", strokes: 1, mnemonic: "Nét sổ thẳng đứng từ trời cắm thẳng xuống đất.", sampleWords: [{ word: "中", reading: "なか", meaning: "Bên trong, giữa" }] },
      { id: "r-3", char: "丶", hanViet: "CHỦ", meaning: "Dấu chấm, đốm lửa nhỏ", strokes: 1, mnemonic: "Tia lửa nhỏ hoặc giọt sương đọng trên lá.", sampleWords: [{ word: "丸", reading: "まる", meaning: "Hình tròn" }] },
      { id: "r-4", char: "丿", hanViet: "PHIỆT", meaning: "Nét phẩy vuốt sang trái", strokes: 1, mnemonic: "Cành cây uốn cong nhẹ sang bên trái.", sampleWords: [{ word: "千", reading: "せん", meaning: "Một nghìn" }] },
      { id: "r-5", char: "乙", hanViet: "ẤT", meaning: "Can thứ 2, uốn khúc mềm mại", strokes: 1, mnemonic: "Hình dáng con mồi hoặc dây leo uốn lượn.", sampleWords: [{ word: "乙女", reading: "おとめ", meaning: "Thiếu nữ trong trắng" }] },
      { id: "r-6", char: "亅", hanViet: "QUYẾT", meaning: "Nét móc lên nhọn", strokes: 1, mnemonic: "Cái móc câu cong nhọn ở đầu mút.", sampleWords: [{ word: "了", reading: "りょう", meaning: "Xong xuôi, kết thúc" }] },
      { id: "r-7", char: "二", hanViet: "NHỊ", meaning: "Số hai, đất và trời", strokes: 2, mnemonic: "Hai nét song song tượng trưng trời ở trên, đất ở dưới.", sampleWords: [{ word: "二月", reading: "にがつ", meaning: "Tháng hai" }] },
      { id: "r-8", char: "亠", hanViet: "ĐẦU", meaning: "Phần nóc, đỉnh chóp phía trên", strokes: 2, mnemonic: "Mái nón che trên đỉnh đầu của một ngôi đình.", sampleWords: [{ word: "京", reading: "きょう", meaning: "Kinh đô" }] },
      { id: "r-9", char: "人", hanViet: "NHÂN", meaning: "Con người, hai chân vững chãi", strokes: 2, mnemonic: "Hình ảnh người đứng nghiêng dang hai chân vững chãi.", sampleWords: [{ word: "日本人", reading: "にほんじん", meaning: "Người Nhật" }] },
      { id: "r-10", char: "儿", hanViet: "NHÂN ĐI", meaning: "Đôi chân người đang bước đi", strokes: 2, mnemonic: "Hai cẳng chân thoăn thoắt tiến bước về phía trước.", sampleWords: [{ word: "兄", reading: "あに", meaning: "Anh trai" }] },
    ],
  },
  {
    lessonNum: 2,
    title: "Bài 2",
    countDesc: "10 bộ",
    characters: [
      { id: "r-11", char: "入", hanViet: "NHẬP", meaning: "Đi vào, gia nhập", strokes: 2, mnemonic: "Cánh cổng mở lối bước vào bên trong.", sampleWords: [{ word: "入口", reading: "いりぐち", meaning: "Lối vào" }] },
      { id: "r-12", char: "八", hanViet: "BÁT", meaning: "Số tám, xòe rộng sang hai bên", strokes: 2, mnemonic: "Hai nét tẽ rộng, biểu thị sự phát tài phát lộc.", sampleWords: [{ word: "八月", reading: "はちがつ", meaning: "Tháng tám" }] },
      { id: "r-13", char: "冂", hanViet: "QUYNH", meaning: "Vùng biên ải xa xôi", strokes: 2, mnemonic: "Vòm thành bao bọc vùng ranh giới.", sampleWords: [{ word: "円", reading: "えん", meaning: "Đồng Yên Nhật" }] },
      { id: "r-14", char: "冖", hanViet: "MỊCH", meaning: "Khăn trùm, tấm phủ lên trên", strokes: 2, mnemonic: "Tấm khăn vuông che phủ đồ vật bên dưới.", sampleWords: [{ word: "冠", reading: "かんむり", meaning: "Vương miện" }] },
      { id: "r-15", char: "冫", hanViet: "BĂNG", meaning: "Băng giá, giọt sương lạnh", strokes: 2, mnemonic: "Hai tinh thể tuyết kết tinh đông cứng lại.", sampleWords: [{ word: "冷たい", reading: "つめたい", meaning: "Lạnh buốt" }] },
      { id: "r-16", char: "几", hanViet: "KỶ", meaning: "Cái bàn trà nhỏ, ghế dựa", strokes: 2, mnemonic: "Chiếc bàn nhỏ hai chân đặt cạnh trà thất.", sampleWords: [{ word: "机", reading: "つくえ", meaning: "Bàn học" }] },
      { id: "r-17", char: "凵", hanViet: "KHẢM", meaning: "Cái hố sâu, vật lõm xuống", strokes: 2, mnemonic: "Cái hố đất đào sâu xuống để bẫy thú.", sampleWords: [{ word: "凶", reading: "きょう", meaning: "Hung dữ, xui xẻo" }] },
      { id: "r-18", char: "刀", hanViet: "ĐAO", meaning: "Con dao, thanh gươm bén", strokes: 2, mnemonic: "Hình con dao găm cong cong sắc nhọn.", sampleWords: [{ word: "刀", reading: "かたな", meaning: "Thanh kiếm Katana" }] },
      { id: "r-19", char: "力", hanViet: "LỰC", meaning: "Sức mạnh, cơ bắp cánh tay", strokes: 2, mnemonic: "Cánh tay gồng cơ bắp cuồn cuộn biểu thị sức khỏe.", sampleWords: [{ word: "力", reading: "ちから", meaning: "Sức lực" }] },
      { id: "r-20", char: "勹", hanViet: "BAO", meaning: "Bọc lại, ôm ấp lấy", strokes: 2, mnemonic: "Tư thế người cúi khom ôm bọc lấy đứa trẻ.", sampleWords: [{ word: "包む", reading: "つつむ", meaning: "Gói ghém, bọc lại" }] },
    ],
  },
  {
    lessonNum: 3,
    title: "Bài 3",
    countDesc: "10 bộ",
    characters: [
      { id: "r-21", char: "匕", hanViet: "CHỦY", meaning: "Cái thìa, muỗng múc canh", strokes: 2, mnemonic: "Cái muôi múc thức ăn bằng gỗ.", sampleWords: [{ word: "匙", reading: "さじ", meaning: "Cái thìa" }] },
      { id: "r-22", char: "匚", hanViet: "PHƯƠNG", meaning: "Cái tủ đựng đồ vuông vức", strokes: 2, mnemonic: "Chiếc hộp mở miệng sang phải để cất đồ.", sampleWords: [{ word: "匠", reading: "しょう", meaning: "Thợ thủ công lành nghề" }] },
      { id: "r-23", char: "十", hanViet: "THẬP", meaning: "Số mười, hoàn mỹ đầy đủ", strokes: 2, mnemonic: "Hai nét đan chữ thập tượng trưng mười phương vũ trụ.", sampleWords: [{ word: "十月", reading: "じゅうがつ", meaning: "Tháng mười" }] },
      { id: "r-24", char: "卜", hanViet: "BỐC", meaning: "Xem bói, vết nứt mai rùa", strokes: 2, mnemonic: "Vết nứt trên mai rùa khi nung bói điềm lành dữ.", sampleWords: [{ word: "占い", reading: "うらない", meaning: "Bói toán" }] },
      { id: "r-25", char: "卩", hanViet: "TIẾT", meaning: "Đốt tre, tư thế người quỳ gối", strokes: 2, mnemonic: "Người quỳ gối nghe lệnh tôn kính.", sampleWords: [{ word: "印", reading: "しるし", meaning: "Dấu ấn" }] },
      { id: "r-26", char: "厂", hanViet: "HÁN", meaning: "Vách đá dựng đứng che chở", strokes: 2, mnemonic: "Vách núi đá nhô ra làm nơi trú mưa nắng.", sampleWords: [{ word: "原", reading: "はら", meaning: "Cánh đồng nguyên sơ" }] },
      { id: "r-27", char: "厶", hanViet: "KHỨ", meaning: "Riêng tư, của riêng cá nhân", strokes: 2, mnemonic: "Cánh tay co lại ôm đồ vật về phía mình.", sampleWords: [{ word: "私", reading: "わたし", meaning: "Tôi, bản thân" }] },
      { id: "r-28", char: "又", hanViet: "HỰU", meaning: "Lại một lần nữa, bàn tay phải", strokes: 2, mnemonic: "Bàn tay nắm lại lập lại hành động.", sampleWords: [{ word: "友", reading: "とも", meaning: "Bạn bè" }] },
      { id: "r-29", char: "口", hanViet: "KHẨU", meaning: "Cái miệng, lối ra vào", strokes: 3, mnemonic: "Hình vẽ khuôn miệng mở to khi nói chuyện.", sampleWords: [{ word: "入口", reading: "いりぐち", meaning: "Lối vào" }] },
      { id: "r-30", char: "囗", hanViet: "VI", meaning: "Vây bọc bốn phía bên ngoài", strokes: 3, mnemonic: "Bức tường thành kín bốn phía bao bọc kinh đô.", sampleWords: [{ word: "国", reading: "くに", meaning: "Đất nước" }] },
    ],
  },
  {
    lessonNum: 4,
    title: "Bài 4",
    countDesc: "10 bộ",
    characters: [
      { id: "r-31", char: "土", hanViet: "THỔ", meaning: "Đất đai màu mỡ", strokes: 3, mnemonic: "Mầm cây nhú lên từ mô đất.", sampleWords: [{ word: "土地", reading: "とち", meaning: "Đất đai" }] },
      { id: "r-32", char: "士", hanViet: "SĨ", meaning: "Kẻ sĩ, người có học, võ sĩ", strokes: 3, mnemonic: "Người văn võ song toàn đứng thẳng.", sampleWords: [{ word: "武士", reading: "ぶし", meaning: "Võ sĩ Samurai" }] },
      { id: "r-33", char: "夕", hanViet: "TỊCH", meaning: "Buổi chiều tối, trăng khuyết mọc", strokes: 3, mnemonic: "Vầng trăng lưỡi liềm ló dạng lúc hoàng hôn.", sampleWords: [{ word: "夕方", reading: "ゆうがた", meaning: "Buổi chiều tà" }] },
      { id: "r-34", char: "大", hanViet: "ĐẠI", meaning: "To lớn, vĩ đại", strokes: 3, mnemonic: "Người dang rộng hai tay hai chân hết cỡ.", sampleWords: [{ word: "大きい", reading: "おおきい", meaning: "To lớn" }] },
      { id: "r-35", char: "女", hanViet: "NỮ", meaning: "Phụ nữ, người con gái", strokes: 3, mnemonic: "Hình ảnh người phụ nữ đoan trang khép nép.", sampleWords: [{ word: "女性", reading: "じょせい", meaning: "Phụ nữ" }] },
      { id: "r-36", char: "子", hanViet: "TỬ", meaning: "Đứa con, trẻ thơ", strokes: 3, mnemonic: "Đứa bé đang quấn tã dang hai tay.", sampleWords: [{ word: "子供", reading: "こども", meaning: "Trẻ em" }] },
      { id: "r-37", char: "宀", hanViet: "MIÊN", meaning: "Mái nhà che chở", strokes: 3, mnemonic: "Mái ngói nóc nhà ấm cúng chở che gia đình.", sampleWords: [{ word: "家", reading: "いえ", meaning: "Ngôi nhà" }] },
      { id: "r-38", char: "寸", hanViet: "THỐN", meaning: "Tấc gang tay, chừng mực", strokes: 3, mnemonic: "Khoảng cách một tấc tính từ cổ tay đến mạch đập.", sampleWords: [{ word: "寸法", reading: "すんぽう", meaning: "Kích thước đo đạc" }] },
      { id: "r-39", char: "小", hanViet: "TIỂU", meaning: "Nhỏ bé, vụn vặt", strokes: 3, mnemonic: "Một vật nhỏ được chia cắt làm đôi ở hai bên.", sampleWords: [{ word: "小さい", reading: "ちいさい", meaning: "Nhỏ nhắn" }] },
      { id: "r-40", char: "山", hanViet: "SƠN", meaning: "Núi non trùng điệp", strokes: 3, mnemonic: "Ba ngọn núi nhấp nhô đứng sừng sững giữa trời.", sampleWords: [{ word: "富士山", reading: "ふじさん", meaning: "Núi Phú Sĩ" }] },
    ],
  },
  {
    lessonNum: 5,
    title: "Bài 5",
    countDesc: "10 bộ",
    characters: [
      { id: "r-41", char: "川", hanViet: "XUYÊN", meaning: "Dòng sông chảy xiết", strokes: 3, mnemonic: "Ba dòng nước cuồn cuộn chảy ra biển lớn.", sampleWords: [{ word: "川", reading: "かわ", meaning: "Dòng sông" }] },
      { id: "r-42", char: "工", hanViet: "CÔNG", meaning: "Thợ thủ công, công xưởng", strokes: 3, mnemonic: "Chiếc thước đo góc chuẩn mực của người thợ mộc.", sampleWords: [{ word: "工学", reading: "こうがく", meaning: "Ngành công nghệ kỹ thuật" }] },
      { id: "r-43", char: "己", hanViet: "KỶ", meaning: "Bản thân mình", strokes: 3, mnemonic: "Sợi dây buộc gọn gàng tự nhận thức lấy mình.", sampleWords: [{ word: "自己", reading: "じこ", meaning: "Tự bản thân" }] },
      { id: "r-44", char: "巾", hanViet: "CÂN", meaning: "Khăn vải, dải lụa", strokes: 3, mnemonic: "Dải khăn vải treo trên giá phơi.", sampleWords: [{ word: "手巾", reading: "しゅきん", meaning: "Khăn tay" }] },
      { id: "r-45", char: "干", hanViet: "CAN", meaning: "Can thiệp, phơi khô, cái mộc", strokes: 3, mnemonic: "Cái khiên chắn che đỡ giáo mác.", sampleWords: [{ word: "干す", reading: "ほす", meaning: "Phơi khô đồ" }] },
      { id: "r-46", char: "幺", hanViet: "YÊU", meaning: "Nhỏ nhắn, sợi chỉ tơ mỏng", strokes: 3, mnemonic: "Sợi tơ nhện mỏng manh uốn lượn.", sampleWords: [{ word: "幻", reading: "まぼろし", meaning: "Ảo ảnh" }] },
      { id: "r-47", char: "广", hanViet: "QUẢNG", meaning: "Mái hiên rộng, mái nhà sườn dốc", strokes: 3, mnemonic: "Mái hiên ngôi nhà lớn tựa vào sườn đồi.", sampleWords: [{ word: "広場", reading: "ひろば", meaning: "Quảng trường" }] },
      { id: "r-48", char: "弓", hanViet: "CUNG", meaning: "Cây cung tên săn bắn", strokes: 3, mnemonic: "Thân cây cung uốn cong có buộc dây cung.", sampleWords: [{ word: "弓道", reading: "きゅうどう", meaning: "Cung đạo Nhật Bản" }] },
      { id: "r-49", char: "心", hanViet: "TÂM", meaning: "Trái tim, tâm tư tình cảm", strokes: 4, mnemonic: "Trái tim đập cùng các mạch máu nhỏ chung quanh.", sampleWords: [{ word: "安心", reading: "あんしん", meaning: "An tâm" }] },
      { id: "r-50", char: "手", hanViet: "THỦ", meaning: "Bàn tay con người", strokes: 4, mnemonic: "Năm ngón tay xòe ra thao tác làm việc.", sampleWords: [{ word: "手紙", reading: "てがみ", meaning: "Bức thư tay" }] },
    ],
  },
  {
    lessonNum: 6,
    title: "Bài 6",
    countDesc: "10 bộ",
    characters: [
      { id: "r-51", char: "日", hanViet: "NHẬT", meaning: "Mặt trời, ban ngày", strokes: 4, mnemonic: "Mặt trời rực sáng có tia lửa ở tâm.", sampleWords: [{ word: "日本", reading: "にほん", meaning: "Nhật Bản" }] },
      { id: "r-52", char: "月", hanViet: "NGUYỆT", meaning: "Mặt trăng, tháng", strokes: 4, mnemonic: "Vầng trăng sáng trong đêm rằm huyền ảo.", sampleWords: [{ word: "月曜日", reading: "げつようび", meaning: "Thứ hai" }] },
      { id: "r-53", char: "木", hanViet: "MỘC", meaning: "Cây cối, gỗ rừng", strokes: 4, mnemonic: "Thân cây vươn cành lên cao, rễ đâm sâu dưới đất.", sampleWords: [{ word: "木曜日", reading: "もくようび", meaning: "Thứ năm" }] },
      { id: "r-54", char: "水", hanViet: "THỦY", meaning: "Nước mát lành", strokes: 4, mnemonic: "Dòng suối trong vắt tung bọt nước sang hai bên.", sampleWords: [{ word: "水", reading: "みず", meaning: "Nước uống" }] },
      { id: "r-55", char: "火", hanViet: "HỎA", meaning: "Ngọn lửa bùng cháy", strokes: 4, mnemonic: "Đốm lửa đỏ bập bùng tỏa tia sáng ấm áp.", sampleWords: [{ word: "花火", reading: "はなび", meaning: "Pháo hoa" }] },
      { id: "r-56", char: "牛", hanViet: "NGƯU", meaning: "Con trâu, con bò", strokes: 4, mnemonic: "Cái đầu bò với hai chiếc sừng nhô cao kiêu hãnh.", sampleWords: [{ word: "牛肉", reading: "ぎゅうにく", meaning: "Thịt bò" }] },
      { id: "r-57", char: "犬", hanViet: "KHUYỂN", meaning: "Con chó trung thành", strokes: 4, mnemonic: "Chú chó đứng vẫy đuôi mừng chủ về.", sampleWords: [{ word: "子犬", reading: "こいぬ", meaning: "Chó con" }] },
      { id: "r-58", char: "王", hanViet: "VƯƠNG", meaning: "Vua chúa, ngọc quý", strokes: 4, mnemonic: "Ba vạch nối liền trời, người và đất do bậc đế vương làm chủ.", sampleWords: [{ word: "王子", reading: "おうじ", meaning: "Hoàng tử" }] },
      { id: "r-59", char: "目", hanViet: "MỤC", meaning: "Con mắt, ánh nhìn", strokes: 5, mnemonic: "Hình vẽ con ngươi tròn trịa trong hốc mắt.", sampleWords: [{ word: "目", reading: "め", meaning: "Đôi mắt" }] },
      { id: "r-60", char: "田", hanViet: "ĐIỀN", meaning: "Thửa ruộng vuông vức", strokes: 5, mnemonic: "Mảnh ruộng chia ô vuông bờ be giữ nước.", sampleWords: [{ word: "田中", reading: "たなか", meaning: "Họ Tanaka" }] },
    ],
  },
  {
    lessonNum: 7,
    title: "Bài 7",
    countDesc: "10 bộ",
    characters: [
      { id: "r-61", char: "白", hanViet: "BẠCH", meaning: "Màu trắng tinh khôi", strokes: 5, mnemonic: "Hạt gạo trắng ngần được xát bóng bẩy.", sampleWords: [{ word: "白い", reading: "しろい", meaning: "Trắng tinh" }] },
      { id: "r-62", char: "石", hanViet: "THẠCH", meaning: "Hòn đá tảng", strokes: 5, mnemonic: "Tảng đá rơi từ vách núi nằm im lìm.", sampleWords: [{ word: "石", reading: "いし", meaning: "Hòn đá" }] },
      { id: "r-63", char: "示", hanViet: "THỊ", meaning: "Bàn thờ, chỉ thị thần linh", strokes: 5, mnemonic: "Bàn đá dâng lễ vật tạ ơn thần linh.", sampleWords: [{ word: "指示", reading: "しじ", meaning: "Chỉ thị hướng dẫn" }] },
      { id: "r-64", char: "禾", hanViet: "HÒA", meaning: "Cây lúa trĩu hạt", strokes: 5, mnemonic: "Bông lúa vàng uốn cong đầu nặng hạt.", sampleWords: [{ word: "私", reading: "わたし", meaning: "Tôi" }] },
      { id: "r-65", char: "穴", hanViet: "HUYỆT", meaning: "Cái hang đá sâu", strokes: 5, mnemonic: "Mái vòm hang động đào sâu trong lòng núi.", sampleWords: [{ word: "穴", reading: "あな", meaning: "Cái hang, lỗ hổng" }] },
      { id: "r-66", char: "立", hanViet: "LẬP", meaning: "Đứng thẳng hiên ngang", strokes: 5, mnemonic: "Dáng người đứng thẳng vững chắc trên mặt đất.", sampleWords: [{ word: "立つ", reading: "たつ", meaning: "Đứng dậy" }] },
      { id: "r-67", char: "糸", hanViet: "MỊCH", meaning: "Sợi tơ tằm, chỉ may", strokes: 6, mnemonic: "Bó tơ tằm mỏng manh được se lại thành sợi chỉ bền chặt.", sampleWords: [{ word: "糸", reading: "いと", meaning: "Sợi chỉ" }] },
      { id: "r-68", char: "耳", hanViet: "NHĨ", meaning: "Cái tai, lắng nghe", strokes: 6, mnemonic: "Vành tai hứng trọn mọi thanh âm đất trời.", sampleWords: [{ word: "耳", reading: "みみ", meaning: "Vành tai" }] },
      { id: "r-69", char: "肉", hanViet: "NHỤC", meaning: "Miếng thịt tươi", strokes: 6, mnemonic: "Khúc thịt có các thớ nạc đan xen rõ rệt.", sampleWords: [{ word: "牛肉", reading: "ぎゅうにく", meaning: "Thịt bò" }] },
      { id: "r-70", char: "自", hanViet: "TỰ", meaning: "Tự mình, cái mũi", strokes: 6, mnemonic: "Ngón tay trỏ chỉ thẳng vào mũi nói 'chính là tôi'.", sampleWords: [{ word: "自分", reading: "じぶん", meaning: "Bản thân mình" }] },
    ],
  },
  {
    lessonNum: 8,
    title: "Bài 8",
    countDesc: "10 bộ",
    characters: [
      { id: "r-71", char: "言", hanViet: "NGÔN", meaning: "Lời nói, ngôn ngữ", strokes: 7, mnemonic: "Lời nói xuất phát từ cái miệng phát ra từng tầng âm thanh.", sampleWords: [{ word: "言葉", reading: "ことば", meaning: "Từ ngữ" }] },
      { id: "r-72", char: "貝", hanViet: "BỐI", meaning: "Con sò, vỏ ốc, tiền bạc cổ", strokes: 7, mnemonic: "Vỏ sò cổ xưa từng được dùng làm tiền tệ trao đổi hàng hóa.", sampleWords: [{ word: "貝", reading: "かい", meaning: "Con sò biển" }] },
      { id: "r-73", char: "車", hanViet: "XA", meaning: "Chiếc xe lăn bánh", strokes: 7, mnemonic: "Cỗ xe ngựa với trục và hai bánh xe vững chãi.", sampleWords: [{ word: "電車", reading: "でんしゃ", meaning: "Tàu điện" }] },
      { id: "r-74", char: "門", hanViet: "MÔN", meaning: "Cánh cổng lớn", strokes: 8, mnemonic: "Hai cánh cửa lớn của cổng thành uy nghiêm.", sampleWords: [{ word: "専門", reading: "せんもん", meaning: "Chuyên môn" }] },
      { id: "r-75", char: "雨", hanViet: "VŨ", meaning: "Cơn mưa rào", strokes: 8, mnemonic: "Mây giăng trên bầu trời rớt từng hạt mưa xuống trần gian.", sampleWords: [{ word: "雨", reading: "あめ", meaning: "Cơn mưa" }] },
      { id: "r-76", char: "青", hanViet: "THANH", meaning: "Màu xanh ngọc, thanh khiết", strokes: 8, mnemonic: "Màu xanh của mầm cỏ tươi non mọc trong giếng nước trong vắt.", sampleWords: [{ word: "青空", reading: "あおぞら", meaning: "Bầu trời trong xanh" }] },
      { id: "r-77", char: "食", hanViet: "THỰC", meaning: "Ăn uống, lương thực", strokes: 9, mnemonic: "Cái bát đựng đầy hạt cơm trắng thơm lừng.", sampleWords: [{ word: "食事", reading: "しょくじ", meaning: "Bữa ăn" }] },
      { id: "r-78", char: "魚", hanViet: "NGƯ", meaning: "Con cá bơi dưới nước", strokes: 11, mnemonic: "Con cá với đầu nhọn, vảy cá và vây bơi lượn trong nước.", sampleWords: [{ word: "魚", reading: "さかな", meaning: "Con cá" }] },
      { id: "r-79", char: "鳥", hanViet: "ĐIỂU", meaning: "Loài chim có cánh", strokes: 11, mnemonic: "Chú chim đậu trên cành cây với đôi mắt tròn xoe và bộ lông mượt mà.", sampleWords: [{ word: "小鳥", reading: "ことり", meaning: "Chú chim nhỏ" }] },
      { id: "r-80", char: "金", hanViet: "KIM", meaning: "Vàng bạc, kim loại quý", strokes: 8, mnemonic: "Kim loại quý giá được chôn sâu tích tụ trong lòng đất mỏ.", sampleWords: [{ word: "お金", reading: "おかね", meaning: "Tiền của" }] },
    ],
  },
  {
    lessonNum: 9,
    title: "Bài 9",
    countDesc: "10 bộ",
    characters: [
      { id: "r-81", char: "竹", hanViet: "TRÚC", meaning: "Cây tre, cây trúc", strokes: 6, mnemonic: "Hai cành lá tre rủ bóng mát rượi.", sampleWords: [{ word: "竹", reading: "たけ", meaning: "Cây tre" }] },
      { id: "r-82", char: "米", hanViet: "MỄ", meaning: "Hạt gạo trắng ngần", strokes: 6, mnemonic: "Hạt lúa xòe đều tám hướng nuôi sống nhân loại.", sampleWords: [{ word: "お米", reading: "おこめ", meaning: "Hạt gạo" }] },
      { id: "r-83", char: "艸", hanViet: "THẢO", meaning: "Cỏ cây hoa lá (bộ thảo đầu 艹)", strokes: 3, mnemonic: "Những ngọn cỏ xanh tốt đâm chồi vào mùa xuân.", sampleWords: [{ word: "花", reading: "はな", meaning: "Bông hoa" }] },
      { id: "r-84", char: "虫", hanViet: "TRÙNG", meaning: "Côn trùng, sâu bọ", strokes: 6, mnemonic: "Chú sâu bò quanh thân cây ăn lá non.", sampleWords: [{ word: "虫", reading: "むし", meaning: "Côn trùng" }] },
      { id: "r-85", char: "血", hanViet: "HUYẾT", meaning: "Giọt máu tươi", strokes: 6, mnemonic: "Giọt máu đỏ rơi vào chén rượu cúng thần linh.", sampleWords: [{ word: "血液", reading: "けつえき", meaning: "Máu" }] },
      { id: "r-86", char: "行", hanViet: "HÀNH", meaning: "Bước đi, ngã tư đường", strokes: 6, mnemonic: "Giao lộ ngã tư nơi mọi người rảo bước đi lại.", sampleWords: [{ word: "行く", reading: "いく", meaning: "Đi lại" }] },
      { id: "r-87", char: "衣", hanViet: "Y", meaning: "Y phục, áo quần", strokes: 6, mnemonic: "Chiếc áo dài vạt cài chéo đoan trang.", sampleWords: [{ word: "着物", reading: "きもの", meaning: "Áo Kimono" }] },
      { id: "r-88", char: "見", hanViet: "KIẾN", meaning: "Trông thấy, nhìn ngắm", strokes: 7, mnemonic: "Con mắt to đặt trên đôi chân đang chăm chú quan sát.", sampleWords: [{ word: "見る", reading: "みる", meaning: "Nhìn ngắm" }] },
      { id: "r-89", char: "角", hanViet: "GIÁC", meaning: "Cái sừng thú, góc nhọn", strokes: 7, mnemonic: "Chiếc sừng cong vút của linh dương dũng mãnh.", sampleWords: [{ word: "角", reading: "かど", meaning: "Góc phố" }] },
      { id: "r-90", char: "走", hanViet: "TẨU", meaning: "Chạy thật nhanh", strokes: 7, mnemonic: "Người vung tay cất bước chạy rượt đuổi phía trước.", sampleWords: [{ word: "走る", reading: "はしる", meaning: "Chạy bộ" }] },
    ],
  },
  {
    lessonNum: 10,
    title: "Bài 10",
    countDesc: "10 bộ",
    characters: [
      { id: "r-91", char: "足", hanViet: "TÚC", meaning: "Bàn chân, đầy đủ", strokes: 7, mnemonic: "Bàn chân bước đi trên mặt đất không biết mỏi mệt.", sampleWords: [{ word: "足", reading: "あし", meaning: "Bàn chân" }] },
      { id: "r-92", char: "身", hanViet: "THÂN", meaning: "Thân thể con người", strokes: 7, mnemonic: "Hình người phụ nữ mang thai bụng tròn đầy đặn.", sampleWords: [{ word: "身体", reading: "からだ", meaning: "Thân thể" }] },
      { id: "r-93", char: "辛", hanViet: "TÂN", meaning: "Cay đắng, vất vả cực nhọc", strokes: 7, mnemonic: "Cây kim châm nhọn gây cảm giác cay buốt thấu xương.", sampleWords: [{ word: "辛い", reading: "からい", meaning: "Cay nồng" }] },
      { id: "r-94", char: "辰", hanViet: "THẦN", meaning: "Rồng, ngôi sao, thì giờ", strokes: 7, mnemonic: "Con trai sò ngậm miệng dưới lớp bùn sâu.", sampleWords: [{ word: "誕生日", reading: "たんじょうび", meaning: "Ngày sinh nhật" }] },
      { id: "r-95", char: "辶", hanViet: "SƯỚC", meaning: "Bước đi trên đường dài (bộ quai xước)", strokes: 3, mnemonic: "Dấu chân người bước đi trên con đường uốn lượn.", sampleWords: [{ word: "道", reading: "みち", meaning: "Con đường" }] },
      { id: "r-96", char: "邑", hanViet: "ẤP", meaning: "Thôn ấp, làng xóm (阝phải)", strokes: 7, mnemonic: "Khu vực dân cư sinh sống thanh bình dưới chân đồi.", sampleWords: [{ word: "都", reading: "みやこ", meaning: "Đô thành" }] },
      { id: "r-97", char: "酉", hanViet: "DẬU", meaning: "Bình rượu ủ men, giờ Dậu", strokes: 7, mnemonic: "Vò rượu gốm kín miệng ủ men say nồng.", sampleWords: [{ word: "酒", reading: "さけ", meaning: "Rượu Sake" }] },
      { id: "r-98", char: "里", hanViet: "LÝ", meaning: "Làng xóm, dặm đường dài", strokes: 7, mnemonic: "Ruộng điền ở trên, đất thổ ở dưới hợp thành thôn bản.", sampleWords: [{ word: "ふる里", reading: "ふるさと", meaning: "Quê hương yêu dấu" }] },
      { id: "r-99", char: "長", hanViet: "TRƯỜNG", meaning: "Dài lâu, trưởng thành", strokes: 8, mnemonic: "Mái tóc dài thướt tha của người lớn tuổi đức cao vọng trọng.", sampleWords: [{ word: "長い", reading: "ながい", meaning: "Dài" }] },
      { id: "r-100", char: "風", hanViet: "PHONG", meaning: "Cơn gió thoảng", strokes: 9, mnemonic: "Gió thổi côn trùng bay lượn khắp khoảng trời.", sampleWords: [{ word: "台風", reading: "たいふう", meaning: "Cơn bão" }] },
    ],
  },
  {
    lessonNum: 11,
    title: "Bài 11",
    countDesc: "10 bộ",
    characters: [
      { id: "r-101", char: "首", hanViet: "THỦ", meaning: "Cái đầu, cổ, thủ lĩnh", strokes: 9, mnemonic: "Cái đầu có chỏm tóc và đôi mắt nhìn chăm chú.", sampleWords: [{ word: "首相", reading: "しゅしょう", meaning: "Thủ tướng" }] },
      { id: "r-102", char: "香", hanViet: "HƯƠNG", meaning: "Mùi hương thơm ngát", strokes: 9, mnemonic: "Hạt lúa chín tỏa mùi thơm ngào ngạt.", sampleWords: [{ word: "香水", reading: "こうすい", meaning: "Nước hoa" }] },
      { id: "r-103", char: "馬", hanViet: "MÃ", meaning: "Con ngựa chiến phi nhanh", strokes: 10, mnemonic: "Ngựa bờm dài bốn vó phi nước đại trên thảo nguyên.", sampleWords: [{ word: "馬", reading: "うま", meaning: "Con ngựa" }] },
      { id: "r-104", char: "骨", hanViet: "CỐT", meaning: "Khung xương cốt", strokes: 10, mnemonic: "Khung xương thịt rắn rỏi đỡ lấy toàn bộ cơ thể.", sampleWords: [{ word: "骨折", reading: "こっせつ", meaning: "Gãy xương" }] },
      { id: "r-105", char: "高", hanViet: "CAO", meaning: "Cao vút, quý giá", strokes: 10, mnemonic: "Tòa tháp chòi canh cao vút vươn tận trời xanh.", sampleWords: [{ word: "高い", reading: "たかい", meaning: "Cao, đắt tiền" }] },
      { id: "r-106", char: "鬼", hanViet: "QUỶ", meaning: "Con quỷ dữ có sừng", strokes: 10, mnemonic: "Khuôn mặt quỷ đeo mặt nạ có sừng và chân quắp.", sampleWords: [{ word: "鬼", reading: "おに", meaning: "Con quỷ Oni" }] },
      { id: "r-107", char: "黄", hanViet: "HOÀNG", meaning: "Màu vàng rực rỡ", strokes: 12, mnemonic: "Miếng ngọc quý tỏa ánh sắc vàng rực rỡ.", sampleWords: [{ word: "黄色", reading: "きいろ", meaning: "Màu vàng" }] },
      { id: "r-108", char: "黒", hanViet: "HẮC", meaning: "Màu đen tuyền", strokes: 11, mnemonic: "Khói muội than bốc lên từ bếp lửa đóng thành vệt đen.", sampleWords: [{ word: "黒い", reading: "くろい", meaning: "Màu đen" }] },
      { id: "r-109", char: "鼻", hanViet: "TỊ", meaning: "Chiếc mũi hít thở", strokes: 14, mnemonic: "Cái mũi hít lấy hương vị tinh túy của đất trời.", sampleWords: [{ word: "鼻", reading: "はな", meaning: "Cái mũi" }] },
      { id: "r-110", char: "齒", hanViet: "XỈ", meaning: "Hàm răng trắng đều", strokes: 15, mnemonic: "Hàng răng đều tăm tắp trong khuôn miệng.", sampleWords: [{ word: "歯医者", reading: "はいしゃ", meaning: "Bác sĩ nha khoa" }] },
    ],
  },
  {
    lessonNum: 12,
    title: "Bài 12",
    countDesc: "10 bộ",
    characters: [
      { id: "r-111", char: "竜", hanViet: "LONG", meaning: "Con rồng thần thoại", strokes: 10, mnemonic: "Thân rồng uốn lượn bay lượn giữa tầng mây.", sampleWords: [{ word: "竜", reading: "りゅう", meaning: "Con rồng" }] },
      { id: "r-112", char: "革", hanViet: "CÁCH", meaning: "Tấm da thuộc, cải cách", strokes: 9, mnemonic: "Bộ da thú được kéo căng phơi khô để làm áo giáp.", sampleWords: [{ word: "革靴", reading: "かわぐつ", meaning: "Giày da" }] },
      { id: "r-113", char: "音", hanViet: "ÂM", meaning: "Âm thanh giai điệu", strokes: 9, mnemonic: "Giai điệu âm thanh du dương phát ra từ nhạc cụ.", sampleWords: [{ word: "音楽", reading: "おんがく", meaning: "Âm nhạc" }] },
      { id: "r-114", char: "頁", hanViet: "HIỆT", meaning: "Trang sách, trang giấy", strokes: 9, mnemonic: "Từng trang sách mở ra đón nhận nguồn tri thức.", sampleWords: [{ word: "頁", reading: "ページ", meaning: "Trang sách" }] },
      { id: "r-115", char: "飛", hanViet: "PHI", meaning: "Bay lượn trên trời", strokes: 9, mnemonic: "Đôi cánh dang rộng bay lượn trên bầu trời tự do.", sampleWords: [{ word: "飛行機", reading: "ひこうき", meaning: "Máy bay" }] },
      { id: "r-116", char: "門", hanViet: "MÔN", meaning: "Cánh cổng khép mở", strokes: 8, mnemonic: "Hai cánh cổng lớn của ngôi chùa cổ kính.", sampleWords: [{ word: "専門", reading: "せんもん", meaning: "Chuyên môn" }] },
      { id: "r-117", char: "阜", hanViet: "PHỤ", meaning: "Gò đất, đồi núi (阝trái)", strokes: 8, mnemonic: "Dãy đồi đất nhô lên thành bậc thang vững chãi.", sampleWords: [{ word: "防ぐ", reading: "ふせぐ", meaning: "Phòng chống" }] },
      { id: "r-118", char: "隹", hanViet: "CHUY", meaning: "Chim đuôi ngắn", strokes: 8, mnemonic: "Chú chim sẻ đuôi ngắn đậu hót líu lo trên cành.", sampleWords: [{ word: "難", reading: "むずかしい", meaning: "Khó khăn" }] },
      { id: "r-119", char: "雨", hanViet: "VŨ", meaning: "Mưa rơi giọt giọt", strokes: 8, mnemonic: "Cơn mưa rào mùa hạ tưới mát cho cây cỏ.", sampleWords: [{ word: "雨季", reading: "うき", meaning: "Mùa mưa" }] },
      { id: "r-120", char: "非", hanViet: "PHI", meaning: "Sai trái, phi lý, đôi cánh ngược", strokes: 8, mnemonic: "Hai hàng lông cánh tẽ ngược hướng thể hiện sự tương phản.", sampleWords: [{ word: "非常に", reading: "ひじょうに", meaning: "Cực kỳ, phi thường" }] },
    ],
  },
  {
    lessonNum: 13,
    title: "Bài 13",
    countDesc: "10 bộ",
    characters: [
      { id: "r-121", char: "韋", hanViet: "VI", meaning: "Da thuộc mềm mại", strokes: 9, mnemonic: "Vòng da thú dẻo dai bọc lấy đồ vật quý giá.", sampleWords: [{ word: "偉大", reading: "いだい", meaning: "Vĩ đại" }] },
      { id: "r-122", char: "韭", hanViet: "CỬU", meaning: "Cây rau hẹ xanh tươi", strokes: 9, mnemonic: "Rau hẹ mọc thành từng bụi xanh non.", sampleWords: [{ word: "韮", reading: "にら", meaning: "Cây rau hẹ" }] },
      { id: "r-123", char: "鬯", hanViet: "SƯỞNG", meaning: "Rượu thơm cúng tế", strokes: 10, mnemonic: "Hũ rượu hương nồng dâng tế tổ tiên.", sampleWords: [{ word: "鬱", reading: "うつ", meaning: "U sầu" }] },
      { id: "r-124", char: "鬲", hanViet: "CÁCH", meaning: "Cái nồi ba chân cổ xưa", strokes: 10, mnemonic: "Chiếc đỉnh nồi ba chân đun thức ăn thời cổ.", sampleWords: [{ word: "隔離", reading: "かくり", meaning: "Cách ly" }] },
      { id: "r-125", char: "鹵", hanViet: "LỖ", meaning: "Đất mặn, ruộng muối biển", strokes: 11, mnemonic: "Ruộng muối kết tinh hạt muối mặn mòi.", sampleWords: [{ word: "塩", reading: "しお", meaning: "Muối" }] },
      { id: "r-126", char: "鹿", hanViet: "LỘC", meaning: "Con hươu sao hiền lành", strokes: 11, mnemonic: "Chú hươu sao có cặp sừng rực rỡ dạo chơi trong rừng.", sampleWords: [{ word: "鹿", reading: "しか", meaning: "Con hươu" }] },
      { id: "r-127", char: "麥", hanViet: "MẠCH", meaning: "Cây lúa mạch vàng ươm", strokes: 11, mnemonic: "Bông lúa mạch đung đưa trong gió thu.", sampleWords: [{ word: "麦茶", reading: "むぎちゃ", meaning: "Trà lúa mạch" }] },
      { id: "r-128", char: "麻", hanViet: "MA", meaning: "Cây gai, cây đay kéo sợi", strokes: 11, mnemonic: "Cây đay phơi trong lều để tách sợi dệt vải gai.", sampleWords: [{ word: "麻酔", reading: "ますい", meaning: "Thuốc gây mê" }] },
      { id: "r-129", char: "黍", hanViet: "THỬ", meaning: "Cây kê dẻo ngọt", strokes: 12, mnemonic: "Hạt kê vàng óng thơm phức dẻo ngọt.", sampleWords: [{ word: "黍", reading: "きび", meaning: "Hạt kê" }] },
      { id: "r-130", char: "鼓", hanViet: "CỔ", meaning: "Cái trống gõ nhịp hội làng", strokes: 13, mnemonic: "Cái trống đặt trên giá gỗ gõ vang rền.", sampleWords: [{ word: "太鼓", reading: "たいこ", meaning: "Trống Taiko" }] },
    ],
  },
];

// N5 KANJI (12 BUỔI • 240 CHỮ CƠ BẢN)
const N5_LESSONS: LessonData[] = [
  {
    lessonNum: 1,
    title: "Buổi 1",
    countDesc: "20 chữ",
    characters: [
      { id: "n5-1", char: "日", hanViet: "NHẬT", meaning: "Mặt trời, ngày", onyomi: "ニチ, ジツ", kunyomi: "ひ, -び, -か", strokes: 4, mnemonic: "Hình mặt trời vuông vắn chiếu sáng.", sampleWords: [{ word: "日本", reading: "にほん", meaning: "Nhật Bản" }] },
      { id: "n5-2", char: "月", hanViet: "NGUYỆT", meaning: "Mặt trăng, tháng", onyomi: "ゲツ, ガツ", kunyomi: "つき", strokes: 4, mnemonic: "Vầng trăng khuyết soi sáng màn đêm.", sampleWords: [{ word: "一月", reading: "いちがつ", meaning: "Tháng một" }] },
      { id: "n5-3", char: "火", hanViet: "HỎA", meaning: "Lửa", onyomi: "カ", kunyomi: "ひ", strokes: 4, mnemonic: "Ngọn lửa bốc lên ấm áp.", sampleWords: [{ word: "火曜日", reading: "かようび", meaning: "Thứ ba" }] },
      { id: "n5-4", char: "水", hanViet: "THỦY", meaning: "Nước", onyomi: "スイ", kunyomi: "みず", strokes: 4, mnemonic: "Dòng nước chảy xiết tung bọt.", sampleWords: [{ word: "水曜日", reading: "すいようび", meaning: "Thứ tư" }] },
      { id: "n5-5", char: "木", hanViet: "MỘC", meaning: "Cây cối", onyomi: "モク, ボク", kunyomi: "き", strokes: 4, mnemonic: "Cây xanh có cành và rễ.", sampleWords: [{ word: "木曜日", reading: "もくようび", meaning: "Thứ năm" }] },
      { id: "n5-6", char: "金", hanViet: "KIM", meaning: "Vàng, tiền", onyomi: "キン", kunyomi: "かね", strokes: 8, mnemonic: "Kho báu vàng giấu trong lòng núi.", sampleWords: [{ word: "金曜日", reading: "きんようび", meaning: "Thứ sáu" }] },
      { id: "n5-7", char: "土", hanViet: "THỔ", meaning: "Đất", onyomi: "ド, ト", kunyomi: "つち", strokes: 3, mnemonic: "Mầm cây nhú lên từ lòng đất mẹ.", sampleWords: [{ word: "土曜日", reading: "どようび", meaning: "Thứ bảy" }] },
      { id: "n5-8", char: "山", hanViet: "SƠN", meaning: "Núi", onyomi: "サン", kunyomi: "やま", strokes: 3, mnemonic: "Ba đỉnh núi nhấp nhô đứng sừng sững.", sampleWords: [{ word: "富士山", reading: "ふじさん", meaning: "Núi Phú Sĩ" }] },
      { id: "n5-9", char: "川", hanViet: "XUYÊN", meaning: "Sông", onyomi: "セン", kunyomi: "かわ", strokes: 3, mnemonic: "Ba dòng nước uốn lượn chảy xuôi.", sampleWords: [{ word: "小川", reading: "おがわ", meaning: "Dòng suối nhỏ" }] },
      { id: "n5-10", char: "田", hanViet: "ĐIỀN", meaning: "Ruộng", onyomi: "デン", kunyomi: "た", strokes: 5, mnemonic: "Thửa ruộng chia làm bốn ô vuông vức.", sampleWords: [{ word: "水田", reading: "すいでん", meaning: "Ruộng lúa nước" }] },
    ],
  },
  {
    lessonNum: 2,
    title: "Buổi 2",
    countDesc: "20 chữ",
    characters: [
      { id: "n5-11", char: "人", hanViet: "NHÂN", meaning: "Người", onyomi: "ジン, ニン", kunyomi: "ひと", strokes: 2, mnemonic: "Hai chân người bước đi nghiêng.", sampleWords: [{ word: "大人", reading: "おとな", meaning: "Người lớn" }] },
      { id: "n5-12", char: "子", hanViet: "TỬ", meaning: "Trẻ con", onyomi: "シ, ス", kunyomi: "こ", strokes: 3, mnemonic: "Đứa bé quấn tã dang hai tay.", sampleWords: [{ word: "子供", reading: "こども", meaning: "Trẻ em" }] },
      { id: "n5-13", char: "女", hanViet: "NỮ", meaning: "Phụ nữ", onyomi: "ジョ", kunyomi: "おんな", strokes: 3, mnemonic: "Người phụ nữ khép nép đoan trang.", sampleWords: [{ word: "女の子", reading: "おんなのこ", meaning: "Bé gái" }] },
      { id: "n5-14", char: "男", hanViet: "NAM", meaning: "Đàn ông", onyomi: "ダン, ナン", kunyomi: "おとこ", strokes: 7, mnemonic: "Người dùng sức (力) trên đồng ruộng (田).", sampleWords: [{ word: "男の子", reading: "おとこのこ", meaning: "Bé trai" }] },
      { id: "n5-15", char: "目", hanViet: "MỤC", meaning: "Mắt", onyomi: "モク", kunyomi: "め", strokes: 5, mnemonic: "Đôi mắt nhìn thấu suốt.", sampleWords: [{ word: "目薬", reading: "めぐすり", meaning: "Thuốc nhỏ mắt" }] },
      { id: "n5-16", char: "口", hanViet: "KHẨU", meaning: "Miệng", onyomi: "コウ, ク", kunyomi: "くち", strokes: 3, mnemonic: "Miệng mở tròn khi phát âm.", sampleWords: [{ word: "入口", reading: "いりぐち", meaning: "Lối vào" }] },
      { id: "n5-17", char: "耳", hanViet: "NHĨ", meaning: "Tai", onyomi: "ジ", kunyomi: "みみ", strokes: 6, mnemonic: "Vành tai lắng nghe tiếng nói.", sampleWords: [{ word: "初耳", reading: "はつみみ", meaning: "Lần đầu nghe thấy" }] },
      { id: "n5-18", char: "手", hanViet: "THỦ", meaning: "Tay", onyomi: "シュ", kunyomi: "て", strokes: 4, mnemonic: "Năm ngón tay cầm bút viết.", sampleWords: [{ word: "上手", reading: "じょうず", meaning: "Khéo léo, giỏi" }] },
      { id: "n5-19", char: "足", hanViet: "TÚC", meaning: "Chân", onyomi: "ソク", kunyomi: "あし", strokes: 7, mnemonic: "Bàn chân bước vững vàng.", sampleWords: [{ word: "足りる", reading: "たりる", meaning: "Đầy đủ" }] },
      { id: "n5-20", char: "力", hanViet: "LỰC", meaning: "Sức mạnh", onyomi: "リョク, リキ", kunyomi: "ちから", strokes: 2, mnemonic: "Cánh tay gồng cơ bắp cuồn cuộn.", sampleWords: [{ word: "体力", reading: "たいりょく", meaning: "Thể lực" }] },
    ],
  },
];

// MOCK DATA CHO CÁC KHÓA HỌC (ẢNH 1 & 2 - KHÔNG CÓ N1)
const COURSES: CourseData[] = [
  {
    id: "BOTHU",
    title: "Bộ thủ Kanji",
    code: "Bộ thủ",
    subtitle: "130 bộ thủ căn bản định hình chữ Hán",
    stats: "13 bài học • 130 bộ thủ",
    iconText: "部首",
    badge: "130",
    colorScheme: {
      bg: "bg-white",
      border: "border-[#86EFAC]",
      text: "text-[#16A34A]",
      iconBg: "bg-gradient-to-b from-[#4ADE80] to-[#16A34A]",
      ribbon: "bg-[#EAB308]",
    },
    lessons: RADICAL_LESSONS,
  },
  {
    id: "N5",
    title: "Kanji N5",
    code: "Kanji N5",
    subtitle: "Chữ Hán sơ cấp 1 • Nhập môn",
    stats: "12 bài học • 240 chữ",
    iconText: "漢字\n字",
    badge: "N5",
    colorScheme: {
      bg: "bg-white",
      border: "border-[#6EE7B7]",
      text: "text-[#059669]",
      iconBg: "bg-gradient-to-b from-[#34D399] to-[#059669]",
      ribbon: "bg-[#EAB308]",
    },
    lessons: N5_LESSONS,
  },
  {
    id: "N4",
    title: "Kanji N4",
    code: "Kanji N4",
    subtitle: "Chữ Hán sơ cấp 2 • Phản xạ",
    stats: "20 bài học • 402 chữ",
    iconText: "漢字\n字",
    badge: "N4",
    colorScheme: {
      bg: "bg-white",
      border: "border-[#93C5FD]",
      text: "text-[#2563EB]",
      iconBg: "bg-gradient-to-b from-[#60A5FA] to-[#2563EB]",
      ribbon: "bg-[#EAB308]",
    },
    lessons: [
      {
        lessonNum: 1,
        title: "Buổi 1",
        countDesc: "20 chữ",
        characters: RADICAL_LESSONS[0].characters,
      },
    ],
  },
  {
    id: "N3",
    title: "Kanji N3",
    code: "Kanji N3",
    subtitle: "Chữ Hán trung cấp • Thực chiến",
    stats: "19 bài học • 384 chữ",
    iconText: "漢字\n字",
    badge: "N3",
    colorScheme: {
      bg: "bg-white",
      border: "border-[#C4B5FD]",
      text: "text-[#7C3AED]",
      iconBg: "bg-gradient-to-b from-[#818CF8] to-[#4F46E5]",
      ribbon: "bg-[#EAB308]",
    },
    lessons: [
      {
        lessonNum: 1,
        title: "Buổi 1",
        countDesc: "20 chữ",
        characters: RADICAL_LESSONS[1].characters,
      },
    ],
  },
  {
    id: "N2",
    title: "Kanji N2",
    code: "Kanji N2",
    subtitle: "Chữ Hán thượng cấp • Đọc báo thương mại",
    stats: "30 bài học • 597 chữ",
    iconText: "漢字\n字",
    badge: "N2",
    colorScheme: {
      bg: "bg-white",
      border: "border-[#FDBA74]",
      text: "text-[#EA580C]",
      iconBg: "bg-gradient-to-b from-[#FB923C] to-[#EA580C]",
      ribbon: "bg-[#EAB308]",
    },
    lessons: [
      {
        lessonNum: 1,
        title: "Buổi 1",
        countDesc: "20 chữ",
        characters: RADICAL_LESSONS[2].characters,
      },
    ],
  },
];

// DANH SÁCH CHỮ CHO HERO CARD LIÊN TƯỞNG ẢNH ĐỘNG (ẢNH 1)
const ANIMATED_KANJI_LIST = [
  { char: "火", hanViet: "HỎA", meaning: "Ngọn lửa bập bùng", animationType: "fire", mnemonic: "Đốm lửa đỏ bùng cháy tỏa ra 2 tia lửa ấm áp.", level: "N5" },
  { char: "木", hanViet: "MỘC", meaning: "Cái cây vươn cành", animationType: "tree", mnemonic: "Thân cây gỗ vươn cành lá lên cao, rễ đâm sâu dưới đất.", level: "N5" },
  { char: "水", hanViet: "THỦY", meaning: "Dòng nước chảy xiết", animationType: "water", mnemonic: "Dòng suối nước trong lành tung bọt trắng xóa.", level: "N5" },
  { char: "山", hanViet: "SƠN", meaning: "Ba đỉnh núi", animationType: "mountain", mnemonic: "Ba đỉnh núi đá sừng sững vươn tận trời mây.", level: "N5" },
  { char: "日", hanViet: "NHẬT", meaning: "Mặt trời tròn", animationType: "sun", mnemonic: "Mặt trời rực rỡ buổi bình minh tỏa tia sáng ngày mới.", level: "N5" },
];

export default function KanjiPage() {
  const { user } = useAuth();
  const { isLevelApproved, getLevelStatus, isDemo } = useEnrollments();

  const [showLockModal, setShowLockModal] = useState(false);
  const [subscriptionModalOpen, setSubscriptionModalOpen] = useState(false);
  const [lockedLessonTarget, setLockedLessonTarget] = useState<number | null>(null);

  const [searchQuery, setSearchQuery] = useState("");

  // Navigation hierarchy:
  // "ROADMAP" (Ảnh 1, 2)
  // "COURSE_LESSONS" (Ảnh 3)
  // "LESSON_MODES" (Ảnh 4)
  // "MODE_LIST" (Ảnh 5)
  // "MODE_FLASHCARD" (Ảnh 6)
  // "MODE_QUIZ" (Ảnh 7)
  // "MODE_ESSAY" (Ảnh 8)
  // "MODE_WRITING" (Ảnh 9)
  // "ANIMATED_VIEWER" (Hero card detail)
  const [currentView, setCurrentView] = useState<
    | "ROADMAP"
    | "COURSE_LESSONS"
    | "LESSON_MODES"
    | "MODE_LIST"
    | "MODE_FLASHCARD"
    | "MODE_QUIZ"
    | "MODE_ESSAY"
    | "MODE_WRITING"
    | "ANIMATED_VIEWER"
  >("ROADMAP");

  const [selectedCourse, setSelectedCourse] = useState<CourseData>(COURSES[0]);
  const currentLevel = selectedCourse.id === "BOTHU" ? "N5" : selectedCourse.id;
  const isApproved = isLevelApproved(currentLevel);
  const levelStatus = getLevelStatus(currentLevel);

  // Lesson accessibility:
  // - Teacher/Admin or approved students for this level can access all lessons.
  // - For unapproved users, only Lesson 1 & 2 of N5/BOTHU are accessible for trial.
  const isLessonAccessible = (lessonNum: number) => {
    if (isApproved) return true;
    return (selectedCourse.id === "BOTHU" || selectedCourse.id === "N5") && lessonNum <= 2;
  };
  const [selectedLesson, setSelectedLesson] = useState<LessonData>(RADICAL_LESSONS[0]);
  const [selectedCharDetail, setSelectedCharDetail] = useState<KanjiChar | null>(null);

  // Flashcard State (Ảnh 6)
  const [fcIndex, setFcIndex] = useState(0);
  const [fcFlipped, setFcFlipped] = useState(false);
  const [learningCount, setLearningCount] = useState(0);
  const [knownCount, setKnownCount] = useState(0);

  // Keyboard navigation for Flashcard (Space to flip, ArrowLeft/Right to navigate)
  useEffect(() => {
    if (currentView !== "MODE_FLASHCARD") return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      if (e.code === "Space" || e.key === " " || e.keyCode === 32) {
        e.preventDefault();
        e.stopPropagation();
        setFcFlipped((prev) => !prev);
      } else if (e.key === "ArrowRight" || e.key === "." || e.key === "ArrowDown") {
        e.preventDefault();
        setFcIndex((prev) => (prev + 1) % selectedLesson.characters.length);
        setFcFlipped(false);
      } else if (e.key === "ArrowLeft" || e.key === "," || e.key === "ArrowUp") {
        e.preventDefault();
        setFcIndex((prev) => (prev - 1 + selectedLesson.characters.length) % selectedLesson.characters.length);
        setFcFlipped(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown, { capture: true, passive: false });
    return () => window.removeEventListener("keydown", handleKeyDown, { capture: true } as any);
  }, [currentView, selectedLesson.characters.length]);

  // Quiz State (Ảnh 7)
  const [quizIndex, setQuizIndex] = useState(0);
  const [showQuizHint, setShowQuizHint] = useState(false);
  const [quizScore, setQuizScore] = useState(0);

  const quizOptions = useMemo(() => {
    const currentAnswer = selectedLesson.characters[quizIndex]?.hanViet || "NHẤT";
    const pool = ["QUYẾT", "NHÂN", "NHẤT", "ĐẠI"];
    const others = pool.filter((p) => p !== currentAnswer).slice(0, 3);
    const options = [currentAnswer, ...others];
    const shift = quizIndex % options.length;
    return [...options.slice(shift), ...options.slice(0, shift)];
  }, [quizIndex, selectedLesson]);

  // Essay State (Ảnh 8)
  const [essayIndex, setEssayIndex] = useState(0);
  const [essayInput, setEssayInput] = useState("");
  const [essayFeedback, setEssayFeedback] = useState<"CORRECT" | "INCORRECT" | null>(null);

  // Writing Canvas State (Ảnh 9)
  const [writingIndex, setWritingIndex] = useState(0);
  const [showWatermark, setShowWatermark] = useState(true);
  const [showWritingAnswer, setShowWritingAnswer] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  // Animated Viewer State (Ảnh 1 Hero)
  const [animIndex, setAnimIndex] = useState(0);

  // Speech synthesizer
  const speakWord = (text: string) => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "ja-JP";
      u.rate = 0.85;
      window.speechSynthesis.speak(u);
    }
  };

  // Canvas Handlers
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    setIsDrawing(true);
    const rect = canvas.getBoundingClientRect();
    const x = "touches" in e ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
    const y = "touches" in e ? e.touches[0].clientY - rect.top : e.clientY - rect.top;
    ctx.beginPath();
    ctx.moveTo(x, y);
    const isDark = typeof document !== "undefined" && (document.documentElement.classList.contains("dark") || document.body.classList.contains("dark"));
    ctx.strokeStyle = isDark ? "#F8FAFC" : "#1E293B";
    ctx.lineWidth = 8;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = "touches" in e ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
    const y = "touches" in e ? e.touches[0].clientY - rect.top : e.clientY - rect.top;
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setShowWritingAnswer(false);
  };

  return (
    <div className="min-h-screen bg-[#F6F2E9] text-[#34383D] flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 py-8 sm:py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* ========================================================================= */}
          {/* 1. VIEW: ROADMAP (Hán tự 漢字 - Image 4 Standard Style)                    */}
          {/* ========================================================================= */}
          {currentView === "ROADMAP" && (
            <div className="space-y-6">
              {/* Header Container (Image 4 Style, rounded-none) */}
              <div className="p-6 sm:p-8 rounded-none bg-white dark:bg-[#221E26] border border-[#F2D0D6] dark:border-[#3D3645] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-2 max-w-xl">
                  <h1 className="text-2xl sm:text-3xl font-black text-[var(--ink)] tracking-tight">
                    Hán tự <span className="font-jp text-[#CF9556]">漢字</span>
                  </h1>
                  <p className="text-xs sm:text-sm text-[var(--ink-2)] leading-relaxed">
                    Lộ trình học chữ Hán từ Bộ thủ đến N2, ghi nhớ qua liên tưởng hình ảnh động và luyện viết nét chuẩn.
                  </p>
                  <div className="mt-2 flex items-center gap-2 text-xs font-bold text-[#CF9556]">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>Biên soạn: Hau Huynh</span>
                  </div>
                </div>

                {/* 5 Japanese Kanji Badges (rounded-none, strictly 1 horizontal row) */}
                <div className="flex items-center gap-2 sm:gap-2.5 flex-nowrap shrink-0 overflow-x-auto py-1">
                  {[
                    { kanji: "漢", label: "Hán", color: "text-[#5B51D8] bg-[#EDEAF9] dark:bg-[#262233] border-[#D4CEF0] dark:border-[#3D3554]" },
                    { kanji: "字", label: "Tự", color: "text-[#C85A78] bg-[#FCECEF] dark:bg-[#332228] border-[#F2CAD4] dark:border-[#52333E]" },
                    { kanji: "部", label: "Bộ", color: "text-[#3A8B78] bg-[#EBF5F3] dark:bg-[#1E2E2A] border-[#C2E3DC] dark:border-[#2D4A42]" },
                    { kanji: "首", label: "Thủ", color: "text-[#CF9556] bg-[#FDF5EB] dark:bg-[#33291F] border-[#F2D0D6] dark:border-[#4D3C2A]" },
                    { kanji: "画", label: "Họa", color: "text-[#5B51D8] bg-[#EDEAF9] dark:bg-[#262233] border-[#D4CEF0] dark:border-[#3D3554]" },
                  ].map((b, idx) => (
                    <div
                      key={idx}
                      className={`w-13 h-14 sm:w-14 sm:h-15 rounded-none border ${b.color} flex flex-col items-center justify-center shadow-2xs shrink-0 select-none transition-transform hover:scale-105`}
                    >
                      <span className="font-jp font-black text-lg sm:text-xl leading-none">
                        {b.kanji}
                      </span>
                      <span className="text-[9px] font-bold tracking-tight opacity-75 mt-0.5">
                        {b.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Search Bar (rounded-none with / shortcut) */}
              <div className="relative">
                <Search className="w-4 h-4 text-[var(--ink-3)] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm khoá theo mã hoặc tên giáo trình..."
                  className="w-full pl-11 pr-12 py-3 bg-white dark:bg-[#221E26] rounded-none border border-[#F2D0D6] dark:border-[#3D3645] text-xs sm:text-sm text-[var(--ink)] placeholder:text-[var(--ink-3)] focus:outline-hidden focus:border-[#CF9556] transition-colors shadow-2xs"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded-none border border-[#F2D0D6] dark:border-[#3D3645] text-[10px] font-mono font-bold text-[var(--ink-3)] bg-[var(--surface-2)]">
                  /
                </span>
              </div>

              {/* Special Animated Mnemonic Card (Image 4 Style, rounded-none) */}
              <div
                onClick={() => setCurrentView("ANIMATED_VIEWER")}
                className="bg-white dark:bg-[#221E26] rounded-none p-5 sm:p-6 border border-[#F2D0D6] dark:border-[#3D3645] shadow-xs hover:border-[#CF9556] transition-all cursor-pointer flex flex-col sm:flex-row items-center justify-between gap-5 group"
              >
                <div className="flex items-center gap-4 sm:gap-5">
                  <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-none bg-[#FDF5EB] dark:bg-[#2D2318] border border-[#F2D0D6] dark:border-[#4D3C2A] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <span className="text-3xl sm:text-4xl font-black font-jp text-[#EA580C] animate-pulse">
                      火
                    </span>
                  </div>
                  <div className="space-y-1">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-none bg-[#EDEAF9] text-[#5B51D8] dark:bg-[#262233] dark:text-[#A89FF5] text-[10px] font-extrabold uppercase">
                      <Sparkles className="w-3 h-3 text-[#CF9556]" />
                      GIÁO TRÌNH ĐẶC BIỆT
                    </div>
                    <h3 className="text-lg sm:text-xl font-bold text-[var(--ink)] group-hover:text-[#CF9556] transition-colors">
                      LIÊN TƯỞNG KANJI — Nhớ chữ bằng ảnh động
                    </h3>
                    <p className="text-xs text-[var(--ink-2)]">
                      Phương pháp hình ảnh hóa trực quan dành riêng cho học viên N5 • N4.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs font-bold text-[#CF9556] group-hover:underline">
                    Trải nghiệm ngay
                  </span>
                  <ArrowRight className="w-4 h-4 text-[#CF9556] group-hover:translate-x-1 transition-transform" />
                </div>
              </div>

              {/* Course Cards List (Ordered N5 -> N2, Image 4 Standard Style, rounded-none) */}
              <div className="space-y-3.5">
                {COURSES.filter((c) => {
                  if (!searchQuery) return true;
                  const q = searchQuery.toLowerCase();
                  return (
                    c.title.toLowerCase().includes(q) ||
                    c.subtitle.toLowerCase().includes(q) ||
                    (c.code && c.code.toLowerCase().includes(q)) ||
                    c.id.toLowerCase().includes(q)
                  );
                }).map((course) => (
                  <div
                    key={course.id}
                    onClick={() => {
                      setSelectedCourse(course);
                      setSelectedLesson(course.lessons[0] || RADICAL_LESSONS[0]);
                      setCurrentView("COURSE_LESSONS");
                    }}
                    className="p-4 sm:p-5 rounded-none bg-white dark:bg-[#221E26] border border-[#F2D0D6] dark:border-[#3D3645] hover:border-[#CF9556] dark:hover:border-[#CF9556] transition-all shadow-2xs hover:shadow-sm cursor-pointer group flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4 sm:gap-5 min-w-0">
                      {/* Left Artwork Banner (rounded-none) */}
                      <div className="w-18 h-18 sm:w-20 sm:h-20 rounded-none bg-linear-to-br from-[#F7F5EF] to-[#F5E8D8] dark:from-[#262233] dark:to-[#1E1A29] border border-[#F2D0D6] dark:border-[#3D3645] p-2 flex flex-col justify-between shrink-0 group-hover:scale-102 transition-transform">
                        <span className="px-1.5 py-0.5 rounded-none bg-[#CF9556] text-white text-[9px] font-extrabold tracking-wider w-fit">
                          {course.badge}
                        </span>
                        <div className="text-center font-jp font-black text-xl sm:text-2xl text-[var(--ink)]">
                          {course.id === "BOTHU" ? "部" : "漢"}
                        </div>
                      </div>

                      {/* Center Info */}
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-[#CF9556]">
                            {course.code || course.title}
                          </span>
                        </div>
                        <h3 className="font-bold text-base sm:text-lg text-[var(--ink)] tracking-tight truncate group-hover:text-[#CF9556] transition-colors">
                          {course.title}
                        </h3>
                        <p className="text-xs text-[var(--ink-2)] truncate">
                          {course.subtitle}
                        </p>
                        <div className="flex items-center gap-3 pt-1 text-[11px] text-[var(--ink-3)] font-medium">
                          <span>{course.stats}</span>
                          <span className="text-[#CF9556] font-bold">• Biên soạn: Hau Huynh</span>
                        </div>
                      </div>
                    </div>

                    {/* Right Arrow Button (rounded-none) */}
                    <div className="shrink-0">
                      <div className="w-10 h-10 rounded-none border border-[#F2D0D6] dark:border-[#3D3645] bg-[#F7F5EF] dark:bg-[#2D2833] flex items-center justify-center text-[var(--ink)] group-hover:bg-[#CF9556] group-hover:text-white group-hover:border-[#CF9556] transition-all shadow-2xs">
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* 2. VIEW: COURSE LESSONS (ẢNH 3)                                           */}
          {/* ========================================================================= */}
          {currentView === "COURSE_LESSONS" && (
            <div className="space-y-8">
              {/* Navigation Header */}
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setCurrentView("ROADMAP")}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-none text-xs font-black text-[#2563EB] hover:bg-[#EFF6FF] transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>{selectedCourse.title}</span>
                </button>

                <div className="text-xs font-bold text-[#CF9556] bg-[#F7F5EF] dark:bg-[#2D2833] px-3 py-1.5 border border-[#F2D0D6] dark:border-[#423847] rounded-none">
                  Biên soạn: <strong>Hau Huynh</strong>
                </div>

                {/* Level selector pills (Bộ thủ, N5, N4, N3, N2 - KHÔNG CÓ N1) */}
                <div className="hidden sm:flex items-center gap-1 bg-white p-1 rounded-full border border-[#E2E8F0] text-xs font-bold shadow-2xs">
                  {COURSES.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        setSelectedCourse(c);
                        setSelectedLesson(c.lessons[0] || RADICAL_LESSONS[0]);
                      }}
                      className={`px-3 py-1 rounded-full transition-colors cursor-pointer ${
                        selectedCourse.id === c.id
                          ? "bg-[#2563EB] text-white shadow-2xs"
                          : "text-[#64748B] dark:text-slate-300 hover:text-[#1E293B] dark:hover:text-white"
                      }`}
                    >
                      {c.id === "BOTHU" ? "Bộ thủ" : c.id}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setCurrentView("ROADMAP")}
                  className="px-4 py-1.5 rounded-full bg-[#DBEAFE] hover:bg-[#BFDBFE] text-xs font-black text-[#2563EB] transition-colors cursor-pointer"
                >
                  TRANG CHỦ
                </button>
              </div>

              {/* Title Header */}
              <div className="text-center space-y-1">
                <h2 className="text-3xl sm:text-4xl font-bold font-jp text-[#1E3A8A] dark:text-white tracking-tight">
                  {selectedCourse.title}
                </h2>
                <p className="text-xs sm:text-sm font-bold text-[#2563EB]">
                  {selectedCourse.stats}
                </p>
              </div>

              {/* Strict Lock Alert Banner when user not approved (Image 9) */}
              {!isApproved && (
                <div className="w-full bg-[#FFFDF0] dark:bg-[#2E281E] border border-[#FDE68A] dark:border-[#524424] rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm text-[#92400E] dark:text-[#FCD34D] shadow-2xs mb-6">
                  <div className="flex items-center gap-2.5">
                    <Lock className="w-4 h-4 text-[#D97706] shrink-0" />
                    <span>
                      Khóa học <strong>{selectedCourse.id === "BOTHU" ? "N5" : selectedCourse.id}</strong> chưa được kích hoạt. Bạn cần đăng ký khóa học và chờ Giáo viên phê duyệt để vào học.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setLockedLessonTarget(null);
                      setShowLockModal(true);
                    }}
                    className="shrink-0 px-4 py-2 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white font-bold text-xs shadow-xs transition-colors cursor-pointer"
                  >
                    Xem yêu cầu mở khóa
                  </button>
                </div>
              )}

              {/* Lesson Cards Grid (13 bài + Tổng ôn - Ảnh 3) */}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5 sm:gap-4">
                {selectedCourse.lessons.map((lesson) => {
                  const isLocked = !isLessonAccessible(lesson.lessonNum);
                  return (
                    <div
                      key={lesson.lessonNum}
                      onClick={() => {
                        if (isLocked) {
                          setLockedLessonTarget(lesson.lessonNum);
                          setShowLockModal(true);
                          return;
                        }
                        setSelectedLesson(lesson);
                        setCurrentView("LESSON_MODES");
                      }}
                      className={`relative bg-white rounded-2xl p-4 sm:p-5 border shadow-xs transition-all cursor-pointer text-center space-y-1 group ${
                        isLocked
                          ? "border-slate-200 bg-slate-50/70 hover:border-amber-400"
                          : "border-[#E2E8F0] hover:shadow-md hover:border-[#60A5FA]"
                      }`}
                    >
                      {/* Lock indicator */}
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-black uppercase text-[#64748B] tracking-wider">
                          BÀI
                        </span>
                        {isLocked ? (
                          <span className="text-amber-600 bg-amber-50 p-1 rounded-md" title="Cần tài khoản học viên">
                            <Lock className="w-3.5 h-3.5" />
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                            {lesson.lessonNum <= 2 ? "Học thử" : "Mở"}
                          </span>
                        )}
                      </div>

                      <div className={`text-3xl sm:text-4xl font-black transition-all ${
                        isLocked ? "text-slate-400 group-hover:text-amber-600" : "text-[#2563EB] group-hover:scale-105"
                      }`}>
                        {lesson.lessonNum}
                      </div>
                      <div className="text-xs font-bold text-[#64748B] pt-0.5">
                        {lesson.countDesc}
                      </div>
                    </div>
                  );
                })}

                {/* TỔNG ÔN CARD */}
                <div
                  onClick={() => {
                    if (!isApproved) {
                      setLockedLessonTarget(14);
                      setShowLockModal(true);
                      return;
                    }
                    setSelectedLesson(selectedCourse.lessons[0] || RADICAL_LESSONS[0]);
                    setCurrentView("LESSON_MODES");
                  }}
                  className="bg-[#EFF6FF] rounded-2xl p-4 sm:p-5 border border-[#BFDBFE] shadow-xs hover:shadow-md hover:border-[#3B82F6] transition-all cursor-pointer text-center space-y-2 flex flex-col items-center justify-center group"
                >
                  <BookOpen className="w-6 h-6 text-[#2563EB] group-hover:scale-110 transition-transform" />
                  <div className="text-xs sm:text-sm font-black text-[#2563EB] uppercase">
                    TỔNG ÔN
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* 3. VIEW: LESSON MODES (ẢNH 4)                                             */}
          {/* ========================================================================= */}
          {currentView === "LESSON_MODES" && (
            <div className="space-y-10">
              {/* Top Navigation */}
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setCurrentView("COURSE_LESSONS")}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black text-[#2563EB] hover:bg-[#EFF6FF] transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>{selectedCourse.title}</span>
                </button>

                {/* Lesson Switcher Navigator (< CHỌN BÀI >) */}
                <div className="flex items-center gap-2 bg-white px-3 py-1 rounded-full border border-[#E2E8F0] shadow-2xs text-xs font-bold text-[#334155]">
                  <button
                    type="button"
                    onClick={() => {
                      const idx = selectedCourse.lessons.findIndex((l) => l.lessonNum === selectedLesson.lessonNum);
                      if (idx > 0) setSelectedLesson(selectedCourse.lessons[idx - 1]);
                    }}
                    className="p-1 hover:text-[#2563EB]"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span>𝌆 BÀI {selectedLesson.lessonNum}</span>
                  <button
                    type="button"
                    onClick={() => {
                      const idx = selectedCourse.lessons.findIndex((l) => l.lessonNum === selectedLesson.lessonNum);
                      if (idx < selectedCourse.lessons.length - 1) setSelectedLesson(selectedCourse.lessons[idx + 1]);
                    }}
                    className="p-1 hover:text-[#2563EB]"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setCurrentView("ROADMAP")}
                  className="px-4 py-1.5 rounded-full bg-[#DBEAFE] hover:bg-[#BFDBFE] text-xs font-black text-[#2563EB] transition-colors cursor-pointer"
                >
                  TRANG CHỦ
                </button>
              </div>

              {/* Title */}
              <div className="text-center space-y-1">
                <h2 className="text-3xl sm:text-4xl font-black text-[#1E3A8A] dark:text-white font-jp">
                  BÀI {selectedLesson.lessonNum}
                </h2>
                <p className="text-xs sm:text-sm font-bold text-[#2563EB] uppercase">
                  {selectedCourse.title} • {selectedLesson.countDesc}
                </p>
              </div>

              {/* 6 Learning Modes (Ảnh 4: DANH SÁCH, FLASHCARD, TRẮC NGHIỆM, TỰ LUẬN, LUYỆN VIẾT, GAME) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5 max-w-4xl mx-auto">
                {/* 1. DANH SÁCH */}
                <div
                  onClick={() => setCurrentView("MODE_LIST")}
                  className="bg-white dark:bg-[#0c121d] rounded-3xl p-6 sm:p-7 border border-[#E2E8F0] dark:border-slate-800 shadow-sm hover:shadow-lg hover:border-[#60A5FA] dark:hover:border-[#22C55E] transition-all cursor-pointer flex flex-col items-center justify-center space-y-3 group"
                >
                  <div className="w-12 h-12 rounded-2xl bg-[#EFF6FF] dark:bg-emerald-950/40 border border-[#BFDBFE] dark:border-emerald-800/50 flex items-center justify-center text-[#2563EB] dark:text-emerald-400 group-hover:scale-110 transition-transform">
                    <Grid className="w-6 h-6" />
                  </div>
                  <span className="text-sm font-black text-[#1E293B] dark:text-[#22C55E] tracking-wider uppercase group-hover:text-emerald-500 dark:group-hover:text-[#4ade80] transition-colors drop-shadow-[0_1px_4px_rgba(34,197,94,0.3)]">
                    DANH SÁCH
                  </span>
                </div>

                {/* 2. FLASHCARD */}
                <div
                  onClick={() => {
                    setFcIndex(0);
                    setFcFlipped(false);
                    setCurrentView("MODE_FLASHCARD");
                  }}
                  className="bg-white dark:bg-[#0c121d] rounded-3xl p-6 sm:p-7 border border-[#E2E8F0] dark:border-slate-800 shadow-sm hover:shadow-lg hover:border-[#60A5FA] dark:hover:border-[#22C55E] transition-all cursor-pointer flex flex-col items-center justify-center space-y-3 group"
                >
                  <div className="w-12 h-12 rounded-2xl bg-[#EFF6FF] dark:bg-emerald-950/40 border border-[#BFDBFE] dark:border-emerald-800/50 flex items-center justify-center text-[#2563EB] dark:text-emerald-400 group-hover:scale-110 transition-transform">
                    <Layers className="w-6 h-6" />
                  </div>
                  <span className="text-sm font-black text-[#1E293B] dark:text-[#22C55E] tracking-wider uppercase group-hover:text-emerald-500 dark:group-hover:text-[#4ade80] transition-colors drop-shadow-[0_1px_4px_rgba(34,197,94,0.3)]">
                    FLASHCARD
                  </span>
                </div>

                {/* 3. TRẮC NGHIỆM */}
                <div
                  onClick={() => {
                    setQuizIndex(0);
                    setShowQuizHint(false);
                    setQuizScore(0);
                    setCurrentView("MODE_QUIZ");
                  }}
                  className="bg-white dark:bg-[#0c121d] rounded-3xl p-6 sm:p-7 border border-[#E2E8F0] dark:border-slate-800 shadow-sm hover:shadow-lg hover:border-[#60A5FA] dark:hover:border-[#22C55E] transition-all cursor-pointer flex flex-col items-center justify-center space-y-3 group"
                >
                  <div className="w-12 h-12 rounded-2xl bg-[#EFF6FF] dark:bg-emerald-950/40 border border-[#BFDBFE] dark:border-emerald-800/50 flex items-center justify-center text-[#2563EB] dark:text-emerald-400 group-hover:scale-110 transition-transform">
                    <Brain className="w-6 h-6" />
                  </div>
                  <span className="text-sm font-black text-[#1E293B] dark:text-[#22C55E] tracking-wider uppercase group-hover:text-emerald-500 dark:group-hover:text-[#4ade80] transition-colors drop-shadow-[0_1px_4px_rgba(34,197,94,0.3)]">
                    TRẮC NGHIỆM
                  </span>
                </div>

                {/* 4. TỰ LUẬN */}
                <div
                  onClick={() => {
                    setEssayIndex(0);
                    setEssayInput("");
                    setEssayFeedback(null);
                    setCurrentView("MODE_ESSAY");
                  }}
                  className="bg-white dark:bg-[#0c121d] rounded-3xl p-6 sm:p-7 border border-[#E2E8F0] dark:border-slate-800 shadow-sm hover:shadow-lg hover:border-[#60A5FA] dark:hover:border-[#22C55E] transition-all cursor-pointer flex flex-col items-center justify-center space-y-3 group"
                >
                  <div className="w-12 h-12 rounded-2xl bg-[#EFF6FF] dark:bg-emerald-950/40 border border-[#BFDBFE] dark:border-emerald-800/50 flex items-center justify-center text-[#2563EB] dark:text-emerald-400 group-hover:scale-110 transition-transform">
                    <FileText className="w-6 h-6" />
                  </div>
                  <span className="text-sm font-black text-[#1E293B] dark:text-[#22C55E] tracking-wider uppercase group-hover:text-emerald-500 dark:group-hover:text-[#4ade80] transition-colors drop-shadow-[0_1px_4px_rgba(34,197,94,0.3)]">
                    TỰ LUẬN
                  </span>
                </div>

                {/* 5. LUYỆN VIẾT */}
                <div
                  onClick={() => {
                    setWritingIndex(0);
                    setShowWatermark(true);
                    clearCanvas();
                    setCurrentView("MODE_WRITING");
                  }}
                  className="bg-white dark:bg-[#0c121d] rounded-3xl p-6 sm:p-7 border border-[#E2E8F0] dark:border-slate-800 shadow-sm hover:shadow-lg hover:border-[#60A5FA] dark:hover:border-[#22C55E] transition-all cursor-pointer flex flex-col items-center justify-center space-y-3 group"
                >
                  <div className="w-12 h-12 rounded-2xl bg-[#EFF6FF] dark:bg-emerald-950/40 border border-[#BFDBFE] dark:border-emerald-800/50 flex items-center justify-center text-[#2563EB] dark:text-emerald-400 group-hover:scale-110 transition-transform font-serif font-black text-xl">
                    木
                  </div>
                  <span className="text-sm font-black text-[#1E293B] dark:text-[#22C55E] tracking-wider uppercase group-hover:text-emerald-500 dark:group-hover:text-[#4ade80] transition-colors drop-shadow-[0_1px_4px_rgba(34,197,94,0.3)]">
                    LUYỆN VIẾT
                  </span>
                </div>

                {/* 6. GAME */}
                <div
                  onClick={() => {
                    setFcIndex(0);
                    setFcFlipped(false);
                    setCurrentView("MODE_FLASHCARD");
                  }}
                  className="bg-white dark:bg-[#0c121d] rounded-3xl p-6 sm:p-7 border border-[#E2E8F0] dark:border-slate-800 shadow-sm hover:shadow-lg hover:border-[#60A5FA] dark:hover:border-[#22C55E] transition-all cursor-pointer flex flex-col items-center justify-center space-y-3 group"
                >
                  <div className="w-12 h-12 rounded-2xl bg-[#EFF6FF] dark:bg-emerald-950/40 border border-[#BFDBFE] dark:border-emerald-800/50 flex items-center justify-center text-[#2563EB] dark:text-emerald-400 group-hover:scale-110 transition-transform">
                    <Gamepad2 className="w-6 h-6" />
                  </div>
                  <span className="text-sm font-black text-[#1E293B] dark:text-[#22C55E] tracking-wider uppercase group-hover:text-emerald-500 dark:group-hover:text-[#4ade80] transition-colors drop-shadow-[0_1px_4px_rgba(34,197,94,0.3)]">
                    GAME
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* 4. MODE 1: DANH SÁCH (ẢNH 5)                                              */}
          {/* ========================================================================= */}
          {currentView === "MODE_LIST" && (
            <div className="space-y-8">
              {/* Header with Close X */}
              <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-4">
                <span className="text-base font-black text-[#1E3A8A] dark:text-white uppercase font-jp">
                  {selectedCourse.title}
                </span>
                <button
                  type="button"
                  onClick={() => setCurrentView("LESSON_MODES")}
                  className="p-1.5 rounded-full bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#2563EB] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Title */}
              <div className="text-center space-y-1">
                <h2 className="text-3xl sm:text-4xl font-black text-[#1E3A8A] dark:text-white font-jp">
                  BÀI {selectedLesson.lessonNum}
                </h2>
                <p className="text-xs sm:text-sm font-semibold text-[#64748B]">
                  {selectedLesson.characters.length} chữ
                </p>
                <p className="text-xs font-bold text-[#2563EB] pt-1">
                  Bấm vào bộ thủ để xem chi tiết
                </p>
              </div>

              {/* Character Tiles Grid (Ảnh 5) */}
              <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-7 gap-3 sm:gap-4 max-w-4xl mx-auto">
                {selectedLesson.characters.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => {
                      setSelectedCharDetail(item);
                      speakWord(item.char);
                    }}
                    className="bg-white dark:bg-[#111827] rounded-2xl p-4 border border-[#E2E8F0] dark:border-slate-800 shadow-xs hover:shadow-md hover:border-[#3B82F6] dark:hover:border-emerald-500 transition-all cursor-pointer text-center space-y-2 group"
                  >
                    <div className="text-4xl sm:text-5xl font-jp font-bold text-[#1E293B] dark:text-white dark:drop-shadow-[0_0_16px_rgba(255,255,255,0.45)] group-hover:scale-110 transition-transform">
                      {item.char}
                    </div>
                    <div className="text-[11px] font-black text-[#64748B] dark:text-slate-300 group-hover:text-[#2563EB] dark:group-hover:text-emerald-400 uppercase">
                      {item.hanViet}
                    </div>
                  </div>
                ))}
              </div>

              {/* Detail Popup Modal */}
              {selectedCharDetail && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
                  <div className="bg-white dark:bg-[#0c121d] rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-[#CBD5E1] dark:border-slate-800 space-y-5 text-[#34383D] dark:text-white">
                    <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
                      <span className="text-xs font-bold uppercase text-[#2563EB]">Chi tiết chữ Hán</span>
                      <button
                        type="button"
                        onClick={() => setSelectedCharDetail(null)}
                        className="p-1 text-[#64748B] dark:text-slate-400 hover:text-[#1E293B] dark:hover:text-white"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="w-20 h-20 rounded-2xl bg-[#EFF6FF] dark:bg-[#111827] border border-[#BFDBFE] dark:border-slate-700 flex items-center justify-center text-5xl font-jp font-bold text-[#1E293B] dark:text-white dark:drop-shadow-[0_0_20px_rgba(255,255,255,0.5)]">
                        {selectedCharDetail.char}
                      </div>
                      <div>
                        <div className="text-2xl font-bold font-jp text-[#2563EB] dark:text-sky-400">{selectedCharDetail.hanViet}</div>
                        <div className="text-xs text-[#64748B] dark:text-slate-300 mt-1">{selectedCharDetail.meaning}</div>
                        <div className="text-[11px] text-[#64748B] mt-0.5">{selectedCharDetail.strokes} nét vẽ</div>
                      </div>
                    </div>

                    {selectedCharDetail.mnemonic && (
                      <div className="p-3.5 bg-[#FEFCE8] border border-[#FEF08A] rounded-xl text-xs text-[#854D0E] space-y-1">
                        <span className="font-bold flex items-center gap-1">
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Câu chuyện liên tưởng:</span>
                        </span>
                        <p className="italic">{selectedCharDetail.mnemonic}</p>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => speakWord(selectedCharDetail.char)}
                      className="w-full py-2.5 rounded-xl bg-[#2563EB] text-white text-xs font-bold shadow-xs flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4" />
                      <span>Nghe phát âm</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ========================================================================= */}
          {/* 5. MODE 2: FLASHCARD (ẢNH 6)                                              */}
          {/* ========================================================================= */}
          {currentView === "MODE_FLASHCARD" && (
            <div className="min-h-[600px] bg-[#1E293B] rounded-3xl p-6 sm:p-10 text-white flex flex-col justify-between max-w-3xl mx-auto shadow-2xl relative">
              {/* Top Controls */}
              <div className="flex items-center justify-between gap-4">
                <span className="px-3 py-1 bg-black/40 rounded-full text-xs font-mono font-bold text-white/80">
                  {fcIndex + 1}/{selectedLesson.characters.length}
                </span>

                {/* Progress bar */}
                <div className="flex-1 max-w-xs h-2 bg-white/20 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-500 rounded-full transition-all"
                    style={{ width: `${((fcIndex + 1) / selectedLesson.characters.length) * 100}%` }}
                  />
                </div>

                <div className="flex items-center gap-2">
                  <button type="button" className="p-2 rounded-full hover:bg-white/10 text-white/80">
                    <Settings className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentView("LESSON_MODES")}
                    className="flex items-center gap-1 px-3 py-1 rounded-full bg-white/10 hover:bg-red-500/20 text-red-400 text-xs font-bold transition-colors cursor-pointer"
                  >
                    <span>[→ THOÁT]</span>
                  </button>
                </div>
              </div>

              {/* Big Center Card (Ảnh 6) */}
              <div
                onClick={() => {
                  setFcFlipped(!fcFlipped);
                  speakWord(selectedLesson.characters[fcIndex]?.char || "");
                }}
                className="my-8 w-full min-h-[300px] bg-white dark:bg-[#0c121d] rounded-3xl p-8 text-[#1E293B] dark:text-white border border-transparent dark:border-slate-800 shadow-2xl flex flex-col items-center justify-between cursor-pointer select-none relative hover:scale-[1.01] transition-transform"
              >
                {!fcFlipped ? (
                  <>
                    <div className="flex-1 flex items-center justify-center">
                      <span className="text-8xl sm:text-9xl font-jp font-bold text-[#0F172A] dark:text-white drop-shadow-[0_0_28px_rgba(255,255,255,0.6)] tracking-wide">
                        {selectedLesson.characters[fcIndex]?.char}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-indigo-500 dark:text-emerald-400 uppercase tracking-widest">
                      CHẠM ĐỂ LẬT • SPACE
                    </div>
                  </>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center space-y-3 animate-in fade-in zoom-in-95 text-center">
                    <div className="text-4xl font-serif font-black text-[#0F172A] dark:text-white">
                      {selectedLesson.characters[fcIndex]?.char}
                    </div>
                    <div className="text-2xl font-black text-[#2563EB] dark:text-sky-400">
                      {selectedLesson.characters[fcIndex]?.hanViet}
                    </div>
                    <div className="text-sm font-semibold text-[#475569] dark:text-slate-300">
                      {selectedLesson.characters[fcIndex]?.meaning}
                    </div>
                    <div className="text-xs text-[#64748B] dark:text-slate-400 italic max-w-sm pt-2">
                      &ldquo;{selectedLesson.characters[fcIndex]?.mnemonic}&rdquo;
                    </div>
                    <div className="text-[10px] font-bold text-indigo-500 dark:text-emerald-400 uppercase tracking-widest pt-2">
                      CHẠM ĐỂ LẬT LẠI MẶT TRƯỚC • SPACE
                    </div>
                  </div>
                )}

                {/* Sub corner buttons */}
                <div className="w-full flex items-center justify-between text-indigo-400 pt-2">
                  <RotateCcw className="w-4 h-4" />
                  <span className="text-[10px] font-bold">⇅</span>
                </div>
              </div>

              {/* Bottom Grading Buttons (Ảnh 6) */}
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => {
                    setLearningCount(learningCount + 1);
                    setFcFlipped(false);
                    setFcIndex((fcIndex + 1) % selectedLesson.characters.length);
                  }}
                  className="py-3 px-4 rounded-2xl bg-[#3B1824] hover:bg-[#4C1D2A] text-red-300 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 border border-red-500/30 cursor-pointer"
                >
                  <span>ĐANG HỌC</span>
                  <span className="px-2 py-0.5 rounded-full bg-red-600 text-white text-xs">{learningCount}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setKnownCount(knownCount + 1);
                    setFcFlipped(false);
                    setFcIndex((fcIndex + 1) % selectedLesson.characters.length);
                  }}
                  className="py-3 px-4 rounded-2xl bg-[#063928] hover:bg-[#074D36] text-emerald-300 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 border border-emerald-500/30 cursor-pointer"
                >
                  <span>ĐÃ BIẾT</span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-xs">{knownCount}</span>
                </button>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* 6. MODE 3: TRẮC NGHIỆM (ẢNH 7)                                            */}
          {/* ========================================================================= */}
          {currentView === "MODE_QUIZ" && (
            <div className="min-h-[580px] bg-[#1E293B] rounded-3xl p-6 sm:p-10 text-white flex flex-col justify-between max-w-2xl mx-auto shadow-2xl relative">
              {/* Top Bar */}
              <div className="flex items-center justify-between gap-4">
                <span className="px-3 py-1 bg-black/40 rounded-full text-xs font-mono font-bold text-white/80">
                  {quizIndex + 1}/{selectedLesson.characters.length}
                </span>

                <div className="flex-1 max-w-xs h-2 bg-white/20 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-500 rounded-full transition-all"
                    style={{ width: `${((quizIndex + 1) / selectedLesson.characters.length) * 100}%` }}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setCurrentView("LESSON_MODES")}
                  className="flex items-center gap-1 px-3 py-1 rounded-full bg-white/10 hover:bg-red-500/20 text-red-400 text-xs font-bold transition-colors cursor-pointer"
                >
                  <span>[→ THOÁT]</span>
                </button>
              </div>

              {/* Center White Card with Character & Hint button (Ảnh 7) */}
              <div className="my-6 w-full min-h-[260px] bg-white rounded-3xl p-6 text-[#1E293B] shadow-2xl flex flex-col items-center justify-center space-y-4 relative">
                <div className="text-7xl sm:text-8xl font-serif font-black text-[#0F172A]">
                  {selectedLesson.characters[quizIndex]?.char}
                </div>

                {/* Hint Button */}
                <button
                  type="button"
                  onClick={() => setShowQuizHint(!showQuizHint)}
                  className="px-4 py-1.5 rounded-full bg-[#F1F5F9] hover:bg-[#E2E8F0] text-xs font-black text-[#334155] flex items-center gap-1.5 shadow-2xs cursor-pointer"
                >
                  <span>{showQuizHint ? selectedLesson.characters[quizIndex]?.meaning : `BỘ ${selectedLesson.characters[quizIndex]?.hanViet}`}</span>
                  <Eye className="w-3.5 h-3.5 text-[#64748B]" />
                </button>
              </div>

              {/* 4 Choices Grid (Ảnh 7) */}
              <div className="grid grid-cols-2 gap-3">
                {quizOptions.map((ans, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        if (ans === selectedLesson.characters[quizIndex]?.hanViet) {
                          setQuizScore(quizScore + 10);
                        }
                        setShowQuizHint(false);
                        setQuizIndex((quizIndex + 1) % selectedLesson.characters.length);
                      }}
                      className="py-4 px-4 rounded-2xl bg-[#0F172A] hover:bg-[#2563EB] text-white font-black text-sm tracking-wide transition-all border border-white/10 active:scale-95 cursor-pointer uppercase shadow-xs"
                    >
                      {ans}
                    </button>
                  ))}
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* 7. MODE 4: TỰ LUẬN (ẢNH 8)                                                */}
          {/* ========================================================================= */}
          {currentView === "MODE_ESSAY" && (
            <div className="max-w-md mx-auto bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-[#CBD5E1] space-y-6">
              {/* Top Bar with 0/10 and Close X (Ảnh 8) */}
              <div className="flex items-center justify-between gap-4">
                <span className="px-3 py-1 bg-[#EFF6FF] text-[#2563EB] rounded-full text-xs font-mono font-bold">
                  {essayIndex + 1} / {selectedLesson.characters.length}
                </span>

                <div className="flex-1 h-2 bg-[#E2E8F0] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-500 rounded-full transition-all"
                    style={{ width: `${((essayIndex + 1) / selectedLesson.characters.length) * 100}%` }}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setCurrentView("LESSON_MODES")}
                  className="p-1.5 rounded-full bg-[#EFF6FF] text-[#2563EB] hover:bg-[#DBEAFE] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Big Character in Center (Ảnh 8) */}
              <div className="py-12 flex items-center justify-center">
                <span className="text-8xl sm:text-9xl font-serif font-black text-[#1E293B]">
                  {selectedLesson.characters[essayIndex]?.char}
                </span>
              </div>

              {/* Input Box & Enter instruction (Ảnh 8) */}
              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Nhập âm Hán Việt..."
                  value={essayInput}
                  onChange={(e) => {
                    setEssayInput(e.target.value);
                    setEssayFeedback(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      const correct = selectedLesson.characters[essayIndex]?.hanViet.toLowerCase();
                      if (essayInput.trim().toLowerCase() === correct) {
                        setEssayFeedback("CORRECT");
                        setTimeout(() => {
                          setEssayInput("");
                          setEssayFeedback(null);
                          setEssayIndex((essayIndex + 1) % selectedLesson.characters.length);
                        }, 800);
                      } else {
                        setEssayFeedback("INCORRECT");
                      }
                    }
                  }}
                  className="w-full text-center py-4 px-4 rounded-2xl border-2 border-[#60A5FA] bg-[#EFF6FF]/60 text-lg font-black text-[#1E293B] focus:outline-none focus:ring-4 focus:ring-blue-400/20"
                />

                {essayFeedback === "CORRECT" && (
                  <div className="text-xs font-bold text-emerald-600 text-center animate-in zoom-in-95">
                    ✓ Chính xác! ({selectedLesson.characters[essayIndex]?.hanViet})
                  </div>
                )}

                {essayFeedback === "INCORRECT" && (
                  <div className="text-xs font-bold text-red-500 text-center animate-in zoom-in-95">
                    ✕ Chưa chính xác! Đáp án đúng: {selectedLesson.characters[essayIndex]?.hanViet}
                  </div>
                )}

                <div className="text-center text-[10px] font-black uppercase tracking-wider text-[#64748B]">
                  NHẤN ENTER ĐỂ KIỂM TRA
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* 8. MODE 5: LUYỆN VIẾT Ô CHỮ MỄ (ẢNH 9)                                    */}
          {/* ========================================================================= */}
          {currentView === "MODE_WRITING" && (
            <div className="max-w-md mx-auto bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-[#CBD5E1] space-y-5">
              {/* Top Bar with Counter, In Mờ toggle, Close X (Ảnh 9) */}
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 bg-[#EFF6FF] text-[#2563EB] rounded-full text-xs font-mono font-bold">
                  {writingIndex + 1} / {selectedLesson.characters.length}
                </span>

                {/* IN MỜ TOGGLE */}
                <div className="flex items-center gap-2 px-3 py-1 bg-[#F1F5F9] rounded-full text-xs font-bold text-[#334155]">
                  <span>IN MỜ</span>
                  <button
                    type="button"
                    onClick={() => setShowWatermark(!showWatermark)}
                    className={`w-9 h-5 rounded-full transition-colors relative cursor-pointer ${
                      showWatermark ? "bg-[#2563EB]" : "bg-slate-300"
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full bg-white shadow-xs transition-transform absolute top-0.5 ${
                        showWatermark ? "right-0.5" : "left-0.5"
                      }`}
                    />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setCurrentView("LESSON_MODES")}
                  className="p-1.5 rounded-full bg-[#EFF6FF] text-[#2563EB] hover:bg-[#DBEAFE] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Title & Subtitle (Ảnh 9) */}
              <div className="text-center space-y-0.5">
                <h3 className="text-2xl font-black text-[#2563EB]">
                  {selectedLesson.characters[writingIndex]?.hanViet}
                </h3>
                <p className="text-xs font-semibold text-[#64748B]">
                  {selectedLesson.characters[writingIndex]?.meaning}
                </p>
              </div>

              {/* Square Canvas with 8-segment crosshair grid (Ảnh 9) */}
              <div className="relative w-72 h-72 sm:w-80 sm:h-80 mx-auto rounded-3xl border-2 border-[#CBD5E1] bg-white overflow-hidden shadow-inner flex items-center justify-center">
                {/* 8-segment Star / Crosshair Dashed Lines (Chữ Mễ 米) */}
                <div className="absolute inset-0 pointer-events-none">
                  {/* Horizontal & Vertical */}
                  <div className="w-full h-[1px] border-t-2 border-dashed border-[#CBD5E1] absolute top-1/2 -translate-y-1/2" />
                  <div className="h-full w-[1px] border-l-2 border-dashed border-[#CBD5E1] absolute left-1/2 -translate-x-1/2" />
                  {/* Diagonals */}
                  <div className="w-[141%] h-[1px] border-t-2 border-dashed border-[#CBD5E1] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rotate-45" />
                  <div className="w-[141%] h-[1px] border-t-2 border-dashed border-[#CBD5E1] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-45" />
                </div>

                {/* Faint Watermark (In Mờ) */}
                {showWatermark && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
                    <span className="text-[170px] sm:text-[190px] font-serif font-black text-[#CBD5E1]/40">
                      {selectedLesson.characters[writingIndex]?.char}
                    </span>
                  </div>
                )}

                {/* Answer reveal */}
                {showWritingAnswer && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
                    <span className="text-[170px] sm:text-[190px] font-serif font-black text-[#2563EB]/80">
                      {selectedLesson.characters[writingIndex]?.char}
                    </span>
                  </div>
                )}

                {/* User Writing Canvas */}
                <canvas
                  ref={canvasRef}
                  width={320}
                  height={320}
                  onMouseDown={startDrawing}
                  onMouseMove={draw}
                  onMouseUp={stopDrawing}
                  onMouseLeave={stopDrawing}
                  onTouchStart={startDrawing}
                  onTouchMove={draw}
                  onTouchEnd={stopDrawing}
                  className="relative z-10 touch-none cursor-crosshair"
                />
              </div>

              <div className="text-center text-[11px] font-bold text-[#64748B]">
                Giờ viết lại không cần nhìn chữ mờ nhé
              </div>

              {/* 3 Bottom Action Buttons (Ảnh 9: GỢI Ý, ĐÁP ÁN, XÓA) */}
              <div className="grid grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => alert(`Gợi ý: Chữ này có ${selectedLesson.characters[writingIndex]?.strokes || 2} nét vẽ. ${selectedLesson.characters[writingIndex]?.mnemonic || ""}`)}
                  className="py-2.5 rounded-xl bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#2563EB] text-xs font-black shadow-xs cursor-pointer"
                >
                  GỢI Ý
                </button>

                <button
                  type="button"
                  onClick={() => setShowWritingAnswer(true)}
                  className="py-2.5 rounded-xl bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#2563EB] text-xs font-black shadow-xs cursor-pointer"
                >
                  ĐÁP ÁN
                </button>

                <button
                  type="button"
                  onClick={clearCanvas}
                  className="py-2.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 text-xs font-black shadow-xs cursor-pointer"
                >
                  XÓA
                </button>
              </div>

              {/* Next Char button */}
              <div className="pt-1 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    clearCanvas();
                    setWritingIndex((writingIndex + 1) % selectedLesson.characters.length);
                  }}
                  className="text-xs font-bold text-[#2563EB] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>Chữ tiếp theo</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* 9. VIEW: ANIMATED MNEMONIC VIEWER (HERO CARD TRONG ẢNH 1)                 */}
          {/* ========================================================================= */}
          {currentView === "ANIMATED_VIEWER" && (
            <div className="max-w-3xl mx-auto space-y-6">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setCurrentView("ROADMAP")}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black text-[#2563EB] hover:bg-[#EFF6FF] transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Quay lại Lộ Trình Kanji</span>
                </button>

                <div className="text-xs font-bold text-[#64748B]">
                  Giáo trình đặc biệt • Nhớ chữ bằng ảnh động
                </div>
              </div>

              {/* Animated Display Card */}
              <div className="bg-white rounded-3xl p-8 border border-[#BFDBFE] shadow-xl text-center space-y-6">
                <div className="inline-block px-3 py-1 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 text-white text-xs font-black uppercase tracking-wider">
                  LIÊN TƯỞNG KANJI N5 • N4
                </div>

                {/* Animated Character Stage */}
                <div className="w-48 h-48 sm:w-56 sm:h-56 mx-auto rounded-3xl bg-gradient-to-br from-amber-50 via-orange-50 to-red-50 border-2 border-orange-200 flex flex-col items-center justify-center relative overflow-hidden shadow-inner group">
                  <div className="text-8xl sm:text-9xl font-serif font-black text-orange-600 transition-transform duration-500 group-hover:scale-110">
                    {ANIMATED_KANJI_LIST[animIndex].char}
                  </div>
                  <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-yellow-300/20 via-transparent to-transparent pointer-events-none animate-pulse" />
                </div>

                <div className="space-y-1">
                  <h3 className="text-3xl font-bold font-jp text-[#1E293B] dark:text-white">
                    {ANIMATED_KANJI_LIST[animIndex].hanViet}
                  </h3>
                  <p className="text-sm font-bold text-orange-600">
                    {ANIMATED_KANJI_LIST[animIndex].meaning}
                  </p>
                  <p className="text-xs text-[#64748B] italic max-w-md mx-auto pt-2">
                    &ldquo;{ANIMATED_KANJI_LIST[animIndex].mnemonic}&rdquo;
                  </p>
                </div>

                {/* Selector pills for animated characters */}
                <div className="flex items-center justify-center gap-2 pt-2 flex-wrap">
                  {ANIMATED_KANJI_LIST.map((k, i) => (
                    <button
                      key={k.char}
                      type="button"
                      onClick={() => setAnimIndex(i)}
                      className={`w-11 h-11 rounded-2xl font-serif font-black text-lg transition-all cursor-pointer ${
                        animIndex === i
                          ? "bg-orange-500 text-white shadow-md scale-105"
                          : "bg-[#F1F5F9] text-[#334155] hover:bg-[#E2E8F0]"
                      }`}
                    >
                      {k.char}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* LOCK MODAL DIALOG (CẦN TÀI KHOẢN HỌC VIÊN CHÍNH THỨC - KHỚP 100% ẢNH 10) */}
        {showLockModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
            <div className="relative w-full max-w-md bg-white rounded-3xl p-6 sm:p-7 shadow-2xl border border-amber-200 text-center space-y-4">
              <button
                type="button"
                onClick={() => setShowLockModal(false)}
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="w-16 h-16 mx-auto rounded-2xl bg-[#FEF3C7] text-[#D97706] flex items-center justify-center shadow-inner">
                <Lock className="w-8 h-8" />
              </div>

              <div className="space-y-1">
                <div className="inline-block px-3.5 py-1 rounded-full bg-[#FEF3C7] dark:bg-amber-950/60 text-[#92400E] dark:text-amber-200 text-xs font-bold tracking-wide">
                  {lockedLessonTarget ? `BÀI ${lockedLessonTarget} ĐANG KHÓA` : `KHÓA HỌC ${selectedCourse.id === "BOTHU" ? "N5" : selectedCourse.id} ĐANG KHÓA`}
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                  Cần Tài Khoản Học Viên Chính Thức
                </h3>
              </div>

              <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed text-left bg-[#FFFDF8] dark:bg-slate-900/60 p-4 rounded-xl border border-amber-100 dark:border-slate-800 space-y-2">
                <p>
                  • <strong>Khóa học yêu cầu phê duyệt:</strong> Cần tài khoản học viên chính thức có đăng ký khóa học đã được <strong>Giáo viên phê duyệt</strong> để truy cập bài học.
                </p>
                <p>
                  • Học viên ở trạng thái <strong>Chờ duyệt (PENDING)</strong> hoặc <strong>Từ chối (REJECTED)</strong> sẽ không thể truy cập nội dung bài học.
                </p>
              </div>

              <div className="bg-[#FFFBEB] rounded-xl p-3.5 border border-[#FDE68A] text-xs text-left">
                {user ? (
                  <>
                    <p className="font-bold text-slate-800 dark:text-white">
                      Tài khoản hiện tại: <span className="text-[#92400E]">{user.email}</span>
                    </p>
                    <p className="text-[11px] text-amber-800 pt-1">
                      Trạng thái: <strong>
                        {levelStatus === "PENDING"
                          ? "Đang chờ Thầy Hậu phê duyệt (PENDING). Vui lòng đợi Thầy duyệt."
                          : levelStatus === "REJECTED"
                          ? "Đơn đăng ký bị từ chối (REJECTED). Vui lòng nộp lại đơn."
                          : "Chưa được kích hoạt học viên."}
                      </strong>
                    </p>
                  </>
                ) : (
                  <>
                    <p className="font-bold text-slate-800 dark:text-white">
                      Tài khoản hiện tại: <span className="text-slate-500">Chưa đăng nhập</span>
                    </p>
                    <p className="text-[11px] text-amber-800 pt-1">
                      Trạng thái: <strong>Vui lòng đăng nhập hoặc đăng ký tài khoản.</strong>
                    </p>
                  </>
                )}
              </div>

              <div className="space-y-2 pt-1">
                <Link
                  href={`/courses/${COURSE_SLUG_MAP[selectedCourse.id] || COURSE_SLUG_MAP["N5"]}?confirm=1`}
                  className="w-full py-3.5 px-4 rounded-xl bg-linear-to-r from-[#D97706] to-[#EA580C] hover:from-[#B45309] hover:to-[#C2410C] text-white font-bold text-sm shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all"
                >
                  <Sparkles className="w-4 h-4 text-amber-200" />
                  <span>Mua ngay khóa học chính thức</span>
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    setShowLockModal(false);
                    setSubscriptionModalOpen(true);
                  }}
                  className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] hover:from-[#4338CA] hover:to-[#6D28D9] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all cursor-pointer"
                >
                  <Crown className="w-4 h-4 text-amber-300" />
                  <span>Nâng cấp lên gói Plus</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Subscription Modal (Chọn gói sử dụng web) */}
        <SubscriptionModal
          isOpen={subscriptionModalOpen}
          onClose={() => setSubscriptionModalOpen(false)}
        />
      </main>

      <Footer />
    </div>
  );
}
