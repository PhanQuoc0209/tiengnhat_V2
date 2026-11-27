"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  Subtitles,
  Sparkles,
  BookOpen,
  Bookmark,
  Check,
  CheckCircle2,
  Clock,
  ArrowLeft,
  ChevronRight,
  Search,
  Volume1,
  X,
  Layers,
  GraduationCap,
} from "lucide-react";
import { fetchApi } from "@/lib/api";

export interface VocabToken {
  word: string;
  readingHiragana: string;
  hanViet?: string;
  romaji?: string;
  meaningVi: string;
  exampleJp?: string;
  exampleVi?: string;
}

export interface SubtitleCue {
  id: string;
  startTimeMs: number;
  endTimeMs: number;
  textJp: string;
  textVi: string;
  vocabTokens?: VocabToken[];
}

export interface VideoLesson {
  id: string;
  title: string;
  subtitle: string;
  level: "N5" | "N4" | "N3" | "N2";
  durationSeconds: number;
  videoUrl: string;
  thumbnailUrl?: string;
  grammarFocus: string;
  cues: SubtitleCue[];
}

export const SAMPLE_VIDEO_LESSONS: VideoLesson[] = [
  {
    id: "vid-n5-01",
    title: "Bài 1: Cuộc gặp đầu tiên & Giới thiệu bản thân",
    subtitle: "Hội thoại chào hỏi tự nhiên giữa Thầy Hậu Huỳnh và bạn du học sinh",
    level: "N5",
    durationSeconds: 155,
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    grammarFocus: "Cấu trúc ~は~です, Chào hỏi 初めまして, Thể lịch sự です/ます",
    cues: [
      {
        id: "c-1",
        startTimeMs: 1000,
        endTimeMs: 4500,
        textJp: "初めまして、ホウです。よろしくおねがいします。",
        textVi: "Rất vui được gặp bạn, tôi là Thầy Hậu. Rất mong được giúp đỡ.",
        vocabTokens: [
          {
            word: "初めまして",
            readingHiragana: "はじめまして",
            hanViet: "SƠ",
            romaji: "hajimemashite",
            meaningVi: "Chào lần đầu gặp mặt, rất vui được làm quen",
            exampleJp: "初めまして、どうぞよろしく。",
            exampleVi: "Rất vui được gặp bạn, mong được giúp đỡ.",
          },
          {
            word: "ホウ",
            readingHiragana: "ほう",
            hanViet: "HẬU",
            romaji: "Hou",
            meaningVi: "Tên riêng (Thầy Hậu Huỳnh)",
          },
          {
            word: "よろしく",
            readingHiragana: "よろしく",
            romaji: "yoroshiku",
            meaningVi: "Mong được chiếu cố, mong được quan tâm",
          },
        ],
      },
      {
        id: "c-2",
        startTimeMs: 5000,
        endTimeMs: 9200,
        textJp: "私は日本語の先生です。ベトナムから来ました。",
        textVi: "Tôi là giáo viên tiếng Nhật. Tôi đến từ Việt Nam.",
        vocabTokens: [
          {
            word: "私",
            readingHiragana: "わたし",
            hanViet: "TƯ",
            romaji: "watashi",
            meaningVi: "Tôi, bản thân mình",
            exampleJp: "私は学生です。",
            exampleVi: "Tôi là học sinh.",
          },
          {
            word: "日本語",
            readingHiragana: "にほんご",
            hanViet: "NHẬT BẢN NGỮ",
            romaji: "nihongo",
            meaningVi: "Tiếng Nhật",
            exampleJp: "日本語を勉強しています。",
            exampleVi: "Tôi đang học tiếng Nhật.",
          },
          {
            word: "先生",
            readingHiragana: "せんせい",
            hanViet: "TIÊN SINH",
            romaji: "sensei",
            meaningVi: "Giáo viên, thầy cô giáo",
          },
          {
            word: "来ました",
            readingHiragana: "きました",
            hanViet: "LAI",
            romaji: "kimashita",
            meaningVi: "Đã đến (thể quá khứ của くる)",
          },
        ],
      },
      {
        id: "c-3",
        startTimeMs: 9800,
        endTimeMs: 14500,
        textJp: "今日から一緒に楽しく日本語を勉強しましょう！",
        textVi: "Từ hôm nay chúng ta hãy cùng nhau học tiếng Nhật thật vui nhé!",
        vocabTokens: [
          {
            word: "今日",
            readingHiragana: "きょう",
            hanViet: "KIM NHẬT",
            romaji: "kyou",
            meaningVi: "Hôm nay",
            exampleJp: "今日はいい天気ですね。",
            exampleVi: "Hôm nay trời đẹp nhỉ.",
          },
          {
            word: "一緒に",
            readingHiragana: "いっしょに",
            hanViet: "NHẤT TỰ",
            romaji: "isshoni",
            meaningVi: "Cùng nhau, cùng với nhau",
          },
          {
            word: "楽しく",
            readingHiragana: "たのしく",
            hanViet: "LẠC / NHẠC",
            romaji: "tanoshiku",
            meaningVi: "Vui vẻ, hào hứng (phó từ)",
          },
          {
            word: "勉強しましょう",
            readingHiragana: "べんきょうしましょう",
            hanViet: "MIỄN CƯỠNG",
            romaji: "benkyou shimashou",
            meaningVi: "Hãy cùng học nhé! (Mẫu rủ rê ~ましょう)",
          },
        ],
      },
      {
        id: "c-4",
        startTimeMs: 15200,
        endTimeMs: 21000,
        textJp: "分からない言葉があれば、画面をクリックしてください。",
        textVi: "Nếu có từ vựng nào chưa hiểu, các bạn hãy nhấp chuột trực tiếp vào màn hình nhé.",
        vocabTokens: [
          {
            word: "分からない",
            readingHiragana: "わからない",
            hanViet: "PHÂN",
            romaji: "wakaranai",
            meaningVi: "Không hiểu, không rõ",
          },
          {
            word: "言葉",
            readingHiragana: "ことば",
            hanViet: "NGÔN DIỆP",
            romaji: "kotoba",
            meaningVi: "Từ ngữ, tiếng nói",
          },
          {
            word: "画面",
            readingHiragana: "がめん",
            hanViet: "HỌA DIỆN",
            romaji: "gamen",
            meaningVi: "Màn hình",
          },
          {
            word: "クリック",
            readingHiragana: "くりっく",
            romaji: "kurikku",
            meaningVi: "Nhấp chuột (click)",
          },
        ],
      },
      {
        id: "c-5",
        startTimeMs: 21800,
        endTimeMs: 27500,
        textJp: "毎日少しずつ練習すれば、必ず上手になりますよ。",
        textVi: "Mỗi ngày luyện tập một chút ít, nhất định bạn sẽ tiến bộ vượt bậc đấy.",
        vocabTokens: [
          {
            word: "毎日",
            readingHiragana: "まいにち",
            hanViet: "MỖI NHẬT",
            romaji: "mainichi",
            meaningVi: "Mỗi ngày, hàng ngày",
          },
          {
            word: "少しずつ",
            readingHiragana: "すこしずつ",
            hanViet: "THIỂU",
            romaji: "sukoshizutsu",
            meaningVi: "Từng chút một, dần dần",
          },
          {
            word: "必ず",
            readingHiragana: "かならず",
            hanViet: "TẤT",
            romaji: "kanarazu",
            meaningVi: "Nhất định, chắc chắn",
          },
          {
            word: "上手",
            readingHiragana: "じょうず",
            hanViet: "THƯỢNG THỦ",
            romaji: "jouzu",
            meaningVi: "Giỏi giang, thành thạo",
          },
        ],
      },
      {
        id: "c-6",
        startTimeMs: 28000,
        endTimeMs: 34000,
        textJp: "さあ、次のレッスンに進みましょう！がんばってください！",
        textVi: "Nào, cùng chuyển sang bài học tiếp theo nhé! Cố gắng lên các bạn!",
        vocabTokens: [
          {
            word: "次",
            readingHiragana: "つぎ",
            hanViet: "THỨ",
            romaji: "tsugi",
            meaningVi: "Tiếp theo, kế tiếp",
          },
          {
            word: "レッスン",
            readingHiragana: "れっすん",
            romaji: "ressun",
            meaningVi: "Bài học (Lesson)",
          },
          {
            word: "進みましょう",
            readingHiragana: "すすめましょう",
            hanViet: "TIẾN",
            romaji: "susumimashou",
            meaningVi: "Hãy cùng tiến lên, cùng chuyển tiếp",
          },
          {
            word: "がんばって",
            readingHiragana: "がんばって",
            hanViet: "NGOAN TRƯƠNG",
            romaji: "ganbatte",
            meaningVi: "Cố lên! Hãy nỗ lực hết mình!",
          },
        ],
      },
    ],
  },
  {
    id: "vid-n5-02",
    title: "Bài 2: Mua sắm & Hỏi giá tiền ở Konbini",
    subtitle: "Thực hành hội thoại thực tế tại cửa hàng tiện lợi Nhật Bản",
    level: "N5",
    durationSeconds: 120,
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
    grammarFocus: "Cấu trúc ~はいくらですか, Trợ từ を, Đếm tiền Yên (円)",
    cues: [
      {
        id: "c2-1",
        startTimeMs: 1000,
        endTimeMs: 4800,
        textJp: "いらっしゃいませ！お弁当を温めますか？",
        textVi: "Kính chào quý khách! Quý khách có muốn hâm nóng hộp cơm bento không ạ?",
        vocabTokens: [
          {
            word: "いらっしゃいませ",
            readingHiragana: "いらっしゃいませ",
            romaji: "irasshaimase",
            meaningVi: "Kính chào quý khách (lời chào của nhân viên quán)",
          },
          {
            word: "お弁当",
            readingHiragana: "おべんとう",
            hanViet: "BIỆN ĐƯƠNG",
            romaji: "obentou",
            meaningVi: "Cơm hộp kiểu Nhật",
          },
          {
            word: "温めますか",
            readingHiragana: "あたためますか",
            hanViet: "ÔN",
            romaji: "atatamemasu ka",
            meaningVi: "Hâm nóng / Làm ấm không ạ?",
          },
        ],
      },
      {
        id: "c2-2",
        startTimeMs: 5200,
        endTimeMs: 8900,
        textJp: "はい、お願いします。あと、このお茶はいくらですか？",
        textVi: "Vâng, xin nhờ bạn làm ấm giúp. À ngoài ra, chai trà này giá bao nhiêu vậy ạ?",
        vocabTokens: [
          {
            word: "お願いします",
            readingHiragana: "おねがいします",
            hanViet: "NGUYỆN",
            romaji: "onegai shimasu",
            meaningVi: "Làm ơn, xin vui lòng giúp tôi",
          },
          {
            word: "お茶",
            readingHiragana: "おちゃ",
            hanViet: "TRÀ",
            romaji: "ocha",
            meaningVi: "Trà xanh, nước chè",
          },
          {
            word: "いくら",
            readingHiragana: "いくら",
            romaji: "ikura",
            meaningVi: "Bao nhiêu tiền",
          },
        ],
      },
      {
        id: "c2-3",
        startTimeMs: 9500,
        endTimeMs: 14000,
        textJp: "そのお茶は百五十円です。全部で六百五十円になります。",
        textVi: "Chai trà đó là 150 yên. Tổng cộng của quý khách là 650 yên ạ.",
        vocabTokens: [
          {
            word: "百五十円",
            readingHiragana: "ひゃくごじゅうえん",
            hanViet: "BÁCH NGŨ THẬP VIÊN",
            romaji: "hyaku gojuu en",
            meaningVi: "150 yên (khoảng 25.000 VNĐ)",
          },
          {
            word: "全部で",
            readingHiragana: "ぜんぶで",
            hanViet: "TOÀN BỘ",
            romaji: "zenbu de",
            meaningVi: "Tổng cộng, tính tất cả",
          },
        ],
      },
    ],
  },
  {
    id: "vid-n4-01",
    title: "Bài 3: Chỉ đường & Đi tàu điện ngầm Tokyo",
    subtitle: "Kỹ năng hỏi đường và xem bảng chuyển ga Yamanote Line",
    level: "N4",
    durationSeconds: 180,
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
    grammarFocus: "Mẫu câu ~てから, Chỉ đường ~をまっすぐ行って, Thể khả năng",
    cues: [
      {
        id: "c3-1",
        startTimeMs: 1200,
        endTimeMs: 6500,
        textJp: "すみません、渋谷駅へはどう行けばいいですか？",
        textVi: "Xin lỗi cho tôi hỏi, muốn đi đến ga Shibuya thì đi như thế nào ạ?",
        vocabTokens: [
          {
            word: "すみません",
            readingHiragana: "すみません",
            romaji: "sumimasen",
            meaningVi: "Xin lỗi / Cho tôi hỏi",
          },
          {
            word: "渋谷駅",
            readingHiragana: "しぶやえき",
            hanViet: "SÁP CỐC DỊCH",
            romaji: "shibuya eki",
            meaningVi: "Ga tàu Shibuya",
          },
          {
            word: "行けばいい",
            readingHiragana: "いけばいい",
            hanViet: "HÀNH",
            romaji: "ikeba ii",
            meaningVi: "Nên đi như thế nào (thể điều kiện + いい)",
          },
        ],
      },
      {
        id: "c3-2",
        startTimeMs: 7000,
        endTimeMs: 12800,
        textJp: "この道をまっすぐ行って、二つ目の交差点を右に曲がってください。",
        textVi: "Bạn cứ đi thẳng theo con đường này, rồi rẽ phải ở ngã tư thứ hai nhé.",
        vocabTokens: [
          {
            word: "まっすぐ",
            readingHiragana: "まっすぐ",
            romaji: "massugu",
            meaningVi: "Đi thẳng một mạch",
          },
          {
            word: "交差点",
            readingHiragana: "こうさてん",
            hanViet: "GIAO SAI ĐIỂM",
            romaji: "kousaten",
            meaningVi: "Ngã tư, điểm giao cắt đường",
          },
          {
            word: "曲がってください",
            readingHiragana: "まがってください",
            hanViet: "KHÚC",
            romaji: "magatte kudasai",
            meaningVi: "Xin hãy rẽ, hãy quẹo",
          },
        ],
      },
    ],
  },
  {
    id: "vid-n3-01",
    title: "Bài 4: Phỏng vấn xin việc & Kính ngữ nơi công sở",
    subtitle: "Rèn luyện phản xạ Sonkeigo và Kenjougo tự tin",
    level: "N3",
    durationSeconds: 210,
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyBlazes.mp4",
    grammarFocus: "Kính ngữ 敬語, Khiêm nhường ngữ 謙譲語, Biểu hiện thương mại",
    cues: [
      {
        id: "c4-1",
        startTimeMs: 1000,
        endTimeMs: 6500,
        textJp: "本日はお忙しい中、面接のお時間をいただき誠にありがとうございます。",
        textVi: "Hôm nay giữa lúc quý công ty bận rộn, em vô cùng cảm ơn vì đã dành thời gian phỏng vấn cho em.",
        vocabTokens: [
          {
            word: "本日",
            readingHiragana: "ほんじつ",
            hanViet: "BỔN NHẬT",
            romaji: "honjitsu",
            meaningVi: "Hôm nay (từ trang trọng của 今日)",
          },
          {
            word: "お忙しい中",
            readingHiragana: "おいそがしいなか",
            hanViet: "MANG TRUNG",
            romaji: "oisogashii naka",
            meaningVi: "Giữa lúc bận rộn (kính ngữ trang trọng)",
          },
          {
            word: "面接",
            readingHiragana: "めんせつ",
            hanViet: "DIỆN TIẾP",
            romaji: "mensetsu",
            meaningVi: "Buổi phỏng vấn",
          },
          {
            word: "誠に",
            readingHiragana: "まことに",
            hanViet: "THÀNH",
            romaji: "makoto ni",
            meaningVi: "Thật sự, hết sức (chân thành)",
          },
        ],
      },
    ],
  },
];

interface Props {
  initialLessonId?: string;
  onLessonChange?: (lessonId: string) => void;
}

export function InteractiveVideoLearning({ initialLessonId, onLessonChange }: Props) {
  const [currentLesson, setCurrentLesson] = useState<VideoLesson>(() => {
    const found = SAMPLE_VIDEO_LESSONS.find((l) => l.id === initialLessonId);
    return found || SAMPLE_VIDEO_LESSONS[0];
  });

  const videoRef = useRef<HTMLVideoElement>(null);
  const transcriptContainerRef = useRef<HTMLDivElement>(null);

  // Playback state
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTimeMs, setCurrentTimeMs] = useState(0);
  const [durationSec, setDurationSec] = useState(currentLesson.durationSeconds);
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0);
  const [volume, setVolume] = useState(1.0);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Subtitle display mode
  const [subtitleMode, setSubtitleMode] = useState<"both" | "jp" | "vi" | "none">("both");

  // Active cue
  const [activeCue, setActiveCue] = useState<SubtitleCue | null>(null);

  // Selected vocab token for popover definition
  const [selectedVocab, setSelectedVocab] = useState<VocabToken | null>(null);
  const [savedVocabs, setSavedVocabs] = useState<string[]>([]);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Search filter inside transcript
  const [searchQuery, setSearchQuery] = useState("");

  // Saved progress
  const [savedProgressSec, setSavedProgressSec] = useState<number | null>(null);
  const [showResumeBanner, setShowResumeBanner] = useState(false);

  // Auto-scroll transcript lock
  const [autoScroll, setAutoScroll] = useState(true);

  // Toast trigger
  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  // Load saved progress on lesson change
  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem(`sensei_video_prog_${currentLesson.id}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.currentTime && parsed.currentTime > 5 && parsed.currentTime < currentLesson.durationSeconds - 5) {
          setSavedProgressSec(parsed.currentTime);
          setShowResumeBanner(true);
        } else {
          setShowResumeBanner(false);
        }
      } else {
        setShowResumeBanner(false);
      }

      // Load saved vocabs
      const savedV = localStorage.getItem("sensei_saved_vocabs");
      if (savedV) {
        try {
          setSavedVocabs(JSON.parse(savedV));
        } catch (_) {}
      }
    }
  }, [currentLesson.id, currentLesson.durationSeconds]);

  // Video time update listener
  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    const currentMs = videoRef.current.currentTime * 1000;
    setCurrentTimeMs(currentMs);

    // Find active cue
    const match = currentLesson.cues.find(
      (cue) => currentMs >= cue.startTimeMs && currentMs <= cue.endTimeMs
    );
    setActiveCue(match || null);

    // Save progress every few seconds
    const sec = Math.floor(videoRef.current.currentTime);
    if (sec > 0 && sec % 4 === 0) {
      saveProgress(sec, false);
    }
  };

  // Save progress helper
  const saveProgress = async (sec: number, completed = false) => {
    if (typeof window === "undefined") return;
    const percent = Math.min(100, Math.round((sec / durationSec) * 100));
    const data = {
      currentTime: sec,
      duration: durationSec,
      percent,
      completed: completed || percent >= 90,
      updatedAt: new Date().toISOString(),
    };
    localStorage.setItem(`sensei_video_prog_${currentLesson.id}`, JSON.stringify(data));

    // Try posting to backend API if available
    try {
      await fetchApi(`/learning/videos/${currentLesson.id}/progress`, {
        method: "POST",
        body: JSON.stringify({
          watchedSeconds: sec,
          durationSeconds: durationSec,
          completed: data.completed,
        }),
      });
    } catch (_) {}
  };

  // Play / Pause toggle
  const togglePlay = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play().catch(() => {});
      setIsPlaying(true);
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
      saveProgress(Math.floor(videoRef.current.currentTime));
    }
  };

  // Seek helper
  const seekToMs = (ms: number, autoStart = true) => {
    if (!videoRef.current) return;
    videoRef.current.currentTime = ms / 1000;
    setCurrentTimeMs(ms);
    if (autoStart) {
      videoRef.current.play().catch(() => {});
      setIsPlaying(true);
    }
  };

  // Skip -5s / +5s
  const skipTime = (deltaSeconds: number) => {
    if (!videoRef.current) return;
    const newTime = Math.max(0, Math.min(durationSec, videoRef.current.currentTime + deltaSeconds));
    videoRef.current.currentTime = newTime;
  };

  // Change Speed
  const handleSpeedChange = (speed: number) => {
    setPlaybackSpeed(speed);
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
  };

  // Toggle Mute
  const toggleMute = () => {
    if (!videoRef.current) return;
    const nextMuted = !isMuted;
    videoRef.current.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  // Volume slider change
  const handleVolumeChange = (newVol: number) => {
    setVolume(newVol);
    setIsMuted(newVol === 0);
    if (videoRef.current) {
      videoRef.current.volume = newVol;
      videoRef.current.muted = newVol === 0;
    }
  };

  // Toggle Fullscreen
  const toggleFullscreen = () => {
    const el = document.getElementById("video-classroom-container");
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  // Word Click Handler: Pauses video and shows popup definition
  const handleTokenClick = (
    e: React.MouseEvent,
    token: VocabToken
  ) => {
    e.stopPropagation();
    if (videoRef.current && !videoRef.current.paused) {
      videoRef.current.pause();
      setIsPlaying(false);
    }
    setSelectedVocab(token);
  };

  // Audio Pronunciation for Word
  const speakJapanese = (text: string) => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "ja-JP";
      utterance.rate = 0.85;
      window.speechSynthesis.speak(utterance);
    }
  };

  // Bookmark / Save Vocab to Flashcard notebook
  const handleSaveVocab = (word: string) => {
    let next: string[];
    if (savedVocabs.includes(word)) {
      next = savedVocabs.filter((w) => w !== word);
      showToast(`Đã bỏ từ 「${word}」 khỏi sổ từ vựng.`);
    } else {
      next = [...savedVocabs, word];
      showToast(`Đã thêm từ 「${word}」 vào sổ từ vựng Flashcard! ✨`);
    }
    setSavedVocabs(next);
    if (typeof window !== "undefined") {
      localStorage.setItem("sensei_saved_vocabs", JSON.stringify(next));
    }
  };

  // Format mm:ss
  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  // Auto scroll transcript to active sentence
  useEffect(() => {
    if (!autoScroll || !activeCue || !transcriptContainerRef.current) return;
    const activeEl = document.getElementById(`cue-item-${activeCue.id}`);
    if (activeEl) {
      activeEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [activeCue, autoScroll]);

  // Keyboard shortcuts (Space = play/pause, Left = -5s, Right = +5s, M = mute, F = fullscreen)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement?.tagName === "INPUT" ||
        document.activeElement?.tagName === "TEXTAREA"
      ) {
        return;
      }
      if (e.code === "Space") {
        e.preventDefault();
        togglePlay();
      } else if (e.code === "ArrowLeft") {
        e.preventDefault();
        skipTime(-5);
      } else if (e.code === "ArrowRight") {
        e.preventDefault();
        skipTime(5);
      } else if (e.key.toLowerCase() === "m") {
        toggleMute();
      } else if (e.key.toLowerCase() === "f") {
        toggleFullscreen();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isPlaying, isMuted, durationSec]);

  // Filtered transcript cues
  const filteredCues = currentLesson.cues.filter((cue) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      cue.textJp.toLowerCase().includes(q) ||
      cue.textVi.toLowerCase().includes(q) ||
      cue.vocabTokens?.some((t) => t.meaningVi.toLowerCase().includes(q) || t.word.toLowerCase().includes(q))
    );
  });

  return (
    <div
      id="video-classroom-container"
      className="space-y-6 max-w-7xl mx-auto text-[#34383D]"
    >
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed top-6 right-6 z-50 bg-[#34383D] text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-3 text-xs font-semibold animate-in fade-in slide-in-from-top-4">
          <Sparkles className="w-4 h-4 text-[#B99B62]" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Header & Lesson Switcher */}
      <div className="bg-[#FCFAF6] border border-[#EADBCA] p-5 sm:p-6 rounded-3xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 mb-1.5">
            <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-[#B99B62] text-white font-serif">
              JLPT {currentLesson.level}
            </span>
            <span className="text-xs text-[#725B30] font-semibold bg-[#EADBCA]/30 px-3 py-1 rounded-full">
              Thầy Hậu Huỳnh
            </span>
            <span className="text-xs text-[#666C73] flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[#B99B62]" />
              {formatTime(currentLesson.durationSeconds)}
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold font-serif text-[#34383D]">
            {currentLesson.title}
          </h1>
          <p className="text-xs sm:text-sm text-[#725B30] mt-1 font-medium">
            {currentLesson.subtitle}
          </p>
        </div>

        {/* Lesson Selector Dropdown */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-[#666C73] whitespace-nowrap">
            Chọn bài giảng:
          </span>
          <select
            value={currentLesson.id}
            onChange={(e) => {
              const sel = SAMPLE_VIDEO_LESSONS.find((l) => l.id === e.target.value);
              if (sel) {
                setCurrentLesson(sel);
                onLessonChange?.(sel.id);
                setIsPlaying(false);
                setCurrentTimeMs(0);
                setActiveCue(null);
                setSelectedVocab(null);
              }
            }}
            className="px-3 py-2 bg-white border border-[#EADBCA] rounded-xl text-xs font-bold text-[#34383D] focus:outline-none focus:ring-2 focus:ring-[#B99B62] shadow-2xs"
          >
            {SAMPLE_VIDEO_LESSONS.map((l) => (
              <option key={l.id} value={l.id}>
                [{l.level}] {l.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Resume Banner */}
      {showResumeBanner && savedProgressSec && (
        <div className="bg-[#FFFDF9] border border-[#B99B62]/40 rounded-2xl p-4 flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#B99B62]/10 text-[#B99B62] flex items-center justify-center shrink-0">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-[#34383D]">
                Bạn đang xem dở bài học này ở phút {formatTime(savedProgressSec)}
              </div>
              <div className="text-[11px] text-[#666C73]">
                Hệ thống đã lưu lại tiến độ học tập gần nhất của bạn.
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                seekToMs(savedProgressSec * 1000, true);
                setShowResumeBanner(false);
              }}
              className="px-3.5 py-1.5 bg-[#B99B62] text-white rounded-xl text-xs font-bold hover:bg-[#A5874E] transition shadow-xs"
            >
              Xem tiếp
            </button>
            <button
              onClick={() => setShowResumeBanner(false)}
              className="p-1.5 text-[#666C73] hover:text-[#34383D]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Grid: Video Player (Left/Center) + Transcript Sidebar (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ========================================================================= */}
        {/* LEFT COLUMN: VIDEO PLAYER                                                 */}
        {/* ========================================================================= */}
        <div className="lg:col-span-8 space-y-4">
          <div className="relative rounded-3xl overflow-hidden bg-black shadow-lg border border-[#EADBCA] group">
            {/* HTML5 Video Element */}
            <video
              ref={videoRef}
              src={currentLesson.videoUrl}
              onTimeUpdate={handleTimeUpdate}
              onLoadedMetadata={() => {
                if (videoRef.current) {
                  setDurationSec(videoRef.current.duration || currentLesson.durationSeconds);
                }
              }}
              onEnded={() => {
                setIsPlaying(false);
                saveProgress(durationSec, true);
                showToast("🎉 Chúc mừng bạn đã hoàn thành bài học video này!");
              }}
              onClick={togglePlay}
              className="w-full aspect-video object-cover cursor-pointer bg-neutral-900"
              playsInline
            />

            {/* Play/Pause Overlay Splash when Paused */}
            {!isPlaying && (
              <div
                onClick={togglePlay}
                className="absolute inset-0 bg-black/30 flex items-center justify-center cursor-pointer transition-opacity"
              >
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#B99B62]/90 text-white flex items-center justify-center shadow-2xl backdrop-blur-xs hover:scale-105 transition-transform">
                  <Play className="w-8 h-8 sm:w-10 sm:h-10 ml-1 fill-white" />
                </div>
              </div>
            )}

            {/* Subtitle Overlay Display on Video */}
            {subtitleMode !== "none" && activeCue && (
              <div className="absolute bottom-16 inset-x-4 sm:inset-x-8 pointer-events-none flex justify-center">
                <div className="pointer-events-auto bg-black/80 backdrop-blur-md rounded-2xl px-5 py-3 border border-white/10 shadow-2xl max-w-2xl text-center space-y-1.5 animate-in fade-in zoom-in-95 duration-200">
                  {/* Japanese Line with Clickable Words */}
                  {(subtitleMode === "both" || subtitleMode === "jp") && (
                    <div className="text-base sm:text-xl font-bold text-white tracking-wide font-sans flex flex-wrap items-center justify-center gap-1.5">
                      {activeCue.vocabTokens && activeCue.vocabTokens.length > 0 ? (
                        activeCue.vocabTokens.map((t, idx) => {
                          const isSaved = savedVocabs.includes(t.word);
                          return (
                            <button
                              key={idx}
                              onClick={(e) => handleTokenClick(e, t)}
                              className={`px-2 py-0.5 rounded-lg border transition-all text-sm sm:text-base font-semibold ${
                                isSaved
                                  ? "bg-[#B99B62]/30 border-[#B99B62] text-[#F3E3C3]"
                                  : "bg-white/10 border-white/20 text-white hover:bg-[#B99B62]/40 hover:border-[#B99B62]"
                              }`}
                              title={`Bấm để xem nghĩa của từ 「${t.word}」`}
                            >
                              <span>{t.word}</span>
                              <span className="text-[10px] text-[#D8C7A8] ml-1 block sm:inline">
                                ({t.readingHiragana})
                              </span>
                            </button>
                          );
                        })
                      ) : (
                        <span>{activeCue.textJp}</span>
                      )}
                    </div>
                  )}

                  {/* Vietnamese Translation Line */}
                  {(subtitleMode === "both" || subtitleMode === "vi") && (
                    <div className="text-xs sm:text-sm font-medium text-[#F6E7D2] italic font-serif">
                      {activeCue.textVi}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Custom Bottom Control Bar */}
            <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent p-3 sm:p-4 text-white space-y-2 opacity-95 group-hover:opacity-100 transition-opacity">
              {/* Progress Slider (Scrubber) */}
              <div className="flex items-center gap-3">
                <span className="text-[11px] font-mono font-semibold text-white/80 w-11 text-right">
                  {formatTime(currentTimeMs / 1000)}
                </span>
                <input
                  type="range"
                  min={0}
                  max={durationSec}
                  step={0.1}
                  value={currentTimeMs / 1000}
                  onChange={(e) => seekToMs(parseFloat(e.target.value) * 1000, false)}
                  className="flex-1 h-1.5 bg-white/30 rounded-lg appearance-none cursor-pointer accent-[#B99B62]"
                />
                <span className="text-[11px] font-mono font-semibold text-white/80 w-11">
                  {formatTime(durationSec)}
                </span>
              </div>

              {/* Action Buttons Row */}
              <div className="flex items-center justify-between text-xs pt-1">
                {/* Left Controls: Play/Pause, Replay 5s, Forward 5s, Volume */}
                <div className="flex items-center gap-2 sm:gap-3">
                  <button
                    onClick={togglePlay}
                    className="p-1.5 rounded-lg hover:bg-white/20 transition"
                    title={isPlaying ? "Tạm dừng (Space)" : "Phát video (Space)"}
                  >
                    {isPlaying ? (
                      <Pause className="w-5 h-5 fill-white" />
                    ) : (
                      <Play className="w-5 h-5 fill-white" />
                    )}
                  </button>

                  <button
                    onClick={() => skipTime(-5)}
                    className="p-1.5 rounded-lg hover:bg-white/20 transition text-white/80 hover:text-white"
                    title="Lùi 5 giây (←)"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => skipTime(5)}
                    className="p-1.5 rounded-lg hover:bg-white/20 transition text-white/80 hover:text-white"
                    title="Tua tới 5 giây (→)"
                  >
                    <RotateCw className="w-4 h-4" />
                  </button>

                  {/* Volume Control */}
                  <div className="flex items-center gap-1.5 group/vol">
                    <button
                      onClick={toggleMute}
                      className="p-1.5 rounded-lg hover:bg-white/20 transition"
                      title={isMuted ? "Bật tiếng (M)" : "Tắt tiếng (M)"}
                    >
                      {isMuted || volume === 0 ? (
                        <VolumeX className="w-4 h-4 text-red-400" />
                      ) : volume < 0.5 ? (
                        <Volume1 className="w-4 h-4" />
                      ) : (
                        <Volume2 className="w-4 h-4" />
                      )}
                    </button>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={isMuted ? 0 : volume}
                      onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                      className="w-14 sm:w-20 h-1 bg-white/30 rounded-lg appearance-none cursor-pointer accent-[#B99B62]"
                    />
                  </div>
                </div>

                {/* Right Controls: Subtitles, Speed, Fullscreen */}
                <div className="flex items-center gap-2 sm:gap-3">
                  {/* Subtitle Toggle */}
                  <div className="flex items-center bg-white/10 rounded-xl p-0.5 border border-white/20">
                    <button
                      onClick={() =>
                        setSubtitleMode((prev) =>
                          prev === "both"
                            ? "jp"
                            : prev === "jp"
                            ? "vi"
                            : prev === "vi"
                            ? "none"
                            : "both"
                        )
                      }
                      className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold text-white hover:bg-white/20 transition"
                      title="Chuyển chế độ phụ đề: Song ngữ / Tiếng Nhật / Tiếng Việt / Tắt"
                    >
                      <Subtitles className="w-3.5 h-3.5 text-[#B99B62]" />
                      <span>
                        {subtitleMode === "both"
                          ? "Song ngữ"
                          : subtitleMode === "jp"
                          ? "Tiếng Nhật"
                          : subtitleMode === "vi"
                          ? "Tiếng Việt"
                          : "Tắt phụ đề"}
                      </span>
                    </button>
                  </div>

                  {/* Speed Selector */}
                  <div className="flex items-center gap-1">
                    {[0.75, 1.0, 1.25, 1.5].map((spd) => (
                      <button
                        key={spd}
                        onClick={() => handleSpeedChange(spd)}
                        className={`px-2 py-0.5 rounded text-[11px] font-bold transition ${
                          playbackSpeed === spd
                            ? "bg-[#B99B62] text-white"
                            : "text-white/70 hover:text-white hover:bg-white/10"
                        }`}
                      >
                        {spd}x
                      </button>
                    ))}
                  </div>

                  {/* Fullscreen Button */}
                  <button
                    onClick={toggleFullscreen}
                    className="p-1.5 rounded-lg hover:bg-white/20 transition text-white/80 hover:text-white"
                    title="Toàn màn hình (F)"
                  >
                    {isFullscreen ? (
                      <Minimize className="w-4 h-4" />
                    ) : (
                      <Maximize className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Grammar & Pedagogical Focus Card */}
          <div className="bg-white rounded-3xl p-5 border border-[#EADBCA] shadow-sm flex items-start gap-4">
            <div className="w-10 h-10 rounded-2xl bg-[#B99B62]/10 text-[#B99B62] flex items-center justify-center shrink-0">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <div className="text-xs font-bold uppercase tracking-wider text-[#666C73]">
                Trọng tâm bài giảng
              </div>
              <div className="text-sm font-semibold text-[#34383D]">
                {currentLesson.grammarFocus}
              </div>
              <div className="text-xs text-[#725B30]">
                💡 Mẹo: Bấm vào bất kỳ từ vựng nào trên phụ đề video để tra nghĩa và lưu vào sổ tay ôn tập.
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* RIGHT COLUMN: INTERACTIVE TRANSCRIPT & VOCABULARY POPUP                   */}
        {/* ========================================================================= */}
        <div className="lg:col-span-4 space-y-4">
          {/* Transcript Panel */}
          <div className="bg-white rounded-3xl border border-[#EADBCA] shadow-sm overflow-hidden flex flex-col h-[520px]">
            {/* Transcript Header with Search & Auto-scroll toggle */}
            <div className="p-4 bg-[#FCFAF6] border-b border-[#EADBCA] space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-[#B99B62]" />
                  <span className="font-bold text-sm text-[#34383D] font-serif">
                    Kịch bản hội thoại
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#EADBCA]/40 text-[#725B30] font-bold">
                    {currentLesson.cues.length} câu
                  </span>
                </div>
                <button
                  onClick={() => setAutoScroll(!autoScroll)}
                  className={`text-[10px] font-bold px-2 py-1 rounded-lg border transition ${
                    autoScroll
                      ? "bg-[#B99B62]/10 border-[#B99B62] text-[#B99B62]"
                      : "bg-white border-[#E2E3E4] text-[#666C73]"
                  }`}
                  title="Tự động cuộn theo giọng nói của video"
                >
                  {autoScroll ? "Cuộn: BẬT" : "Cuộn: TẮT"}
                </button>
              </div>

              {/* Search input */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#666C73] absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Tìm kiếm câu thoại hoặc từ vựng..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 bg-white border border-[#EADBCA] rounded-xl text-xs text-[#34383D] focus:outline-none focus:ring-1 focus:ring-[#B99B62]"
                />
              </div>
            </div>

            {/* Transcript Scrollable Cue List */}
            <div
              ref={transcriptContainerRef}
              className="flex-1 overflow-y-auto p-3 space-y-2.5 divide-y divide-[#EADBCA]/30"
            >
              {filteredCues.map((cue) => {
                const isActive = activeCue?.id === cue.id;
                return (
                  <div
                    key={cue.id}
                    id={`cue-item-${cue.id}`}
                    onClick={() => seekToMs(cue.startTimeMs, true)}
                    className={`pt-2.5 px-3 py-2.5 rounded-2xl cursor-pointer transition-all ${
                      isActive
                        ? "bg-[#FFFDF9] border-2 border-[#B99B62] shadow-sm -translate-y-0.5"
                        : "hover:bg-[#FCFAF6] border border-transparent"
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] text-[#666C73] font-mono mb-1">
                      <span className="font-bold text-[#B99B62]">
                        {formatTime(cue.startTimeMs / 1000)} - {formatTime(cue.endTimeMs / 1000)}
                      </span>
                      {isActive && (
                        <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                          Đang phát
                        </span>
                      )}
                    </div>

                    <div className="text-xs sm:text-sm font-bold text-[#34383D] leading-relaxed font-sans">
                      {cue.textJp}
                    </div>

                    <div className="text-[11px] text-[#725B30] mt-0.5 font-medium leading-relaxed font-serif">
                      {cue.textVi}
                    </div>

                    {/* Word tags inside cue */}
                    {cue.vocabTokens && cue.vocabTokens.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {cue.vocabTokens.map((t, idx) => (
                          <span
                            key={idx}
                            onClick={(e) => handleTokenClick(e, t)}
                            className="text-[10px] px-2 py-0.5 bg-[#FCFAF6] border border-[#EADBCA] text-[#725B30] rounded-md font-semibold hover:bg-[#B99B62] hover:text-white transition"
                          >
                            {t.word}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Interactive Vocabulary Definition Modal / Card */}
          {selectedVocab && (
            <div className="bg-[#FFFDF9] rounded-3xl p-5 border-2 border-[#B99B62] shadow-md space-y-4 animate-in fade-in zoom-in-95 duration-150">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xl font-extrabold text-[#34383D] font-sans">
                      {selectedVocab.word}
                    </span>
                    <button
                      onClick={() => speakJapanese(selectedVocab.word)}
                      className="p-1 rounded-full bg-[#B99B62]/10 text-[#B99B62] hover:bg-[#B99B62]/20 transition"
                      title="Phát âm tiếng Nhật chuẩn"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="text-xs text-[#725B30] font-medium mt-0.5">
                    {selectedVocab.readingHiragana} • {selectedVocab.romaji}
                    {selectedVocab.hanViet && (
                      <span className="ml-1 text-[#B99B62] font-bold">
                        [{selectedVocab.hanViet}]
                      </span>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => setSelectedVocab(null)}
                  className="p-1 text-[#666C73] hover:text-[#34383D]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Definition */}
              <div className="p-3 bg-white rounded-2xl border border-[#EADBCA] space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#666C73]">
                  Ý nghĩa tiếng Việt
                </span>
                <p className="text-sm font-bold text-[#34383D]">
                  {selectedVocab.meaningVi}
                </p>
              </div>

              {/* Example sentence if any */}
              {selectedVocab.exampleJp && (
                <div className="text-xs bg-[#FCFAF6] p-3 rounded-2xl border border-[#EADBCA] space-y-1">
                  <span className="text-[10px] font-bold text-[#725B30] block">
                    Ví dụ minh họa:
                  </span>
                  <div className="font-bold text-[#34383D]">
                    {selectedVocab.exampleJp}
                  </div>
                  <div className="text-[#666C73] italic">
                    {selectedVocab.exampleVi}
                  </div>
                </div>
              )}

              {/* Save to Flashcard Button */}
              <div className="flex items-center justify-between pt-1">
                <button
                  onClick={() => handleSaveVocab(selectedVocab.word)}
                  className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition shadow-xs ${
                    savedVocabs.includes(selectedVocab.word)
                      ? "bg-emerald-600 text-white hover:bg-emerald-700"
                      : "bg-[#B99B62] text-white hover:bg-[#A5874E]"
                  }`}
                >
                  {savedVocabs.includes(selectedVocab.word) ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Đã lưu vào sổ từ vựng Flashcard</span>
                    </>
                  ) : (
                    <>
                      <Bookmark className="w-4 h-4" />
                      <span>Lưu vào sổ từ vựng Flashcard</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
