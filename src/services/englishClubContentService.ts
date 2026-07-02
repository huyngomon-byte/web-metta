import { authToken } from '@/services/authService';

export type EnglishClubWhyClubColumn = { title: string; points: string[] };
export type EnglishClubAgeCard = { level: string; grade: string; blurb: string; tracks: string[] };

export type EnglishClubContent = {
  heroKicker: string;
  heroTitle: string;
  heroSubtitle: string;
  heroDesc: string;
  heroCtaPrimary: string;
  heroCtaSecondary: string;
  heroBadges: string[];

  hookSectionTitle: string;
  hook1Title: string;
  hook1Cta: string;
  hook2Title: string;
  hook2Cta: string;

  problemsSectionTitle: string;
  problems: string[];

  whyClubSectionTitle: string;
  whyClub: EnglishClubWhyClubColumn[];

  quickInfo: string[];

  agesSectionTitle: string;
  agesSectionDesc: string;
  ageCards: EnglishClubAgeCard[];

  classActivitiesTitle: string;
  classActivitiesDesc: string;
  classActivitiesCenter: string;
  classActivities: string[];

  homeActivitiesTitle: string;
  homeActivitiesDesc: string;
  homeActivitiesCenter: string;
  homeActivities: string[];

  formTitle: string;
  formDesc: string;
  hotline: string;
  address: string;

  footerTagline: string;
};

export const DEFAULT_ENGLISH_CLUB_CONTENT: EnglishClubContent = {
  heroKicker: 'English Project Club',
  heroTitle: 'Global Citizen Club',
  heroSubtitle: 'Học tiếng Anh qua trải nghiệm thế giới',
  heroDesc: 'CLB tiếng Anh giúp con tự tin giao tiếp, kể chuyện, thuyết trình, làm dự án và khám phá thế giới bằng tiếng Anh.',
  heroCtaPrimary: 'Đăng ký trải nghiệm miễn phí',
  heroCtaSecondary: 'Xem hoạt động của con',
  heroBadges: ['8 buổi học', '100% giáo viên nước ngoài', 'Showcase cuối khóa'],

  hookSectionTitle: 'Ba mẹ nhận ngay 2 quyền lợi miễn phí',
  hook1Title: 'Test trình độ tiếng Anh 1-1 với giáo viên nước ngoài miễn phí',
  hook1Cta: 'Đăng ký test miễn phí',
  hook2Title: '2 buổi tham gia CLB tiếng Anh miễn phí',
  hook2Cta: 'Giữ chỗ học thử',

  problemsSectionTitle: 'Có phải ba mẹ đang muốn con...',
  problems: [
    'Dám nói tiếng Anh tự tin hơn',
    'Không còn học tiếng Anh khô khan',
    'Biết trình bày ý tưởng rõ ràng',
    'Có môi trường luyện nói với giáo viên nước ngoài',
  ],

  whyClubSectionTitle: 'Tại sao nên chọn Global Citizen Club?',
  whyClub: [
    { title: 'Năng lực tiếng Anh', points: ['Tiếp xúc học liệu thực tế', 'Luyện tập phát triển ngôn ngữ'] },
    { title: 'Chơi mà học', points: ['Khám phá kiến thức qua truyện, dự án, hoạt động'] },
    { title: 'Kỹ năng thế kỷ 21', points: ['Tự tin, kỷ luật, sáng tạo, phản biện', 'Hợp tác và giao tiếp hiệu quả'] },
    { title: 'Kết nối đa văn hóa', points: ['Kết bạn mới, khám phá đam mê mới', 'Tìm hiểu văn hóa qua trải nghiệm VR'] },
  ],

  quickInfo: ['8 buổi học', '1.5 giờ/buổi', '100% giáo viên nước ngoài', 'Lớp nhỏ 10-15 học sinh', 'Có Showcase cuối khóa'],

  agesSectionTitle: 'Global Citizen Club dành cho ai?',
  agesSectionDesc: '3 độ tuổi, mỗi con một lộ trình vừa sức.',
  ageCards: [
    { level: 'Kid', grade: 'Lớp 1-2', blurb: 'Làm quen tiếng Anh vui nhộn', tracks: ['Young Orator', 'Storytelling', 'PBL'] },
    { level: 'Junior', grade: 'Lớp 3-5', blurb: 'Thuyết trình & kể chuyện', tracks: ['Young Orator', 'Storytelling', 'PBL'] },
    { level: 'Senior', grade: 'Lớp 6-7', blurb: 'Tranh biện & nghiên cứu', tracks: ['TED Talks', 'Debate'] },
  ],

  classActivitiesTitle: 'Hoạt động tại lớp',
  classActivitiesDesc: 'Con học qua trải nghiệm, không chỉ ngồi nghe.',
  classActivitiesCenter: 'Tương tác trong lớp học',
  classActivities: ['Làm dự án', 'Thảo luận nhóm', 'Tranh biện', 'VR Fieldtrip', 'Đóng vai', 'Học hợp tác'],

  homeActivitiesTitle: 'Hoạt động tại nhà',
  homeActivitiesDesc: 'Con tiếp tục hoàn thiện sản phẩm sau giờ học.',
  homeActivitiesCenter: 'Hoạt động tại nhà',
  homeActivities: ['Hoàn thiện sản phẩm', 'Thiết kế', 'Recording', 'Viết cảm nhận', 'Luyện thuyết trình', 'Ảnh & video sản phẩm'],

  formTitle: 'Đăng ký trải nghiệm miễn phí',
  formDesc: 'METTA sẽ liên hệ tư vấn lớp phù hợp cho bé.',
  hotline: '0940 446 661',
  address: 'METTA Hà Đông',

  footerTagline: 'Giỏi ngoại ngữ, giàu kỹ năng, lãnh đạo tương lai',
};

const CONFIG_ID = 'englishClubLanding';

function padArray(value: unknown, length: number, fallback: string[]): string[] {
  const arr = Array.isArray(value) ? value.map((item) => String(item ?? '')) : [];
  const result = arr.slice(0, length);
  while (result.length < length) result.push(fallback[result.length] ?? '');
  return result;
}

function mergeWhyClub(value: unknown): EnglishClubWhyClubColumn[] {
  const arr = Array.isArray(value) ? value : [];
  return DEFAULT_ENGLISH_CLUB_CONTENT.whyClub.map((fallback, index) => {
    const item = arr[index] as Partial<EnglishClubWhyClubColumn> | undefined;
    return {
      title: typeof item?.title === 'string' && item.title.trim() ? item.title : fallback.title,
      points: Array.isArray(item?.points) && item.points.length ? item.points.map(String) : fallback.points,
    };
  });
}

function mergeAgeCards(value: unknown): EnglishClubAgeCard[] {
  const arr = Array.isArray(value) ? value : [];
  return DEFAULT_ENGLISH_CLUB_CONTENT.ageCards.map((fallback, index) => {
    const item = arr[index] as Partial<EnglishClubAgeCard> | undefined;
    return {
      level: typeof item?.level === 'string' && item.level.trim() ? item.level : fallback.level,
      grade: typeof item?.grade === 'string' && item.grade.trim() ? item.grade : fallback.grade,
      blurb: typeof item?.blurb === 'string' && item.blurb.trim() ? item.blurb : fallback.blurb,
      tracks: Array.isArray(item?.tracks) && item.tracks.length ? item.tracks.map(String) : fallback.tracks,
    };
  });
}

function mergeContent(partial: Partial<EnglishClubContent> | null | undefined): EnglishClubContent {
  const source = partial || {};
  const merged: EnglishClubContent = { ...DEFAULT_ENGLISH_CLUB_CONTENT };
  for (const key of Object.keys(DEFAULT_ENGLISH_CLUB_CONTENT) as Array<keyof EnglishClubContent>) {
    const value = source[key];
    if (typeof value === 'string' && value.trim()) (merged as Record<string, unknown>)[key] = value;
  }
  merged.heroBadges = padArray(source.heroBadges, 3, DEFAULT_ENGLISH_CLUB_CONTENT.heroBadges);
  merged.problems = padArray(source.problems, 4, DEFAULT_ENGLISH_CLUB_CONTENT.problems);
  merged.quickInfo = padArray(source.quickInfo, 5, DEFAULT_ENGLISH_CLUB_CONTENT.quickInfo);
  merged.classActivities = padArray(source.classActivities, 6, DEFAULT_ENGLISH_CLUB_CONTENT.classActivities);
  merged.homeActivities = padArray(source.homeActivities, 6, DEFAULT_ENGLISH_CLUB_CONTENT.homeActivities);
  merged.whyClub = mergeWhyClub(source.whyClub);
  merged.ageCards = mergeAgeCards(source.ageCards);
  return merged;
}

async function authHeaders(): Promise<Record<string, string>> {
  const token = await authToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export const englishClubContentService = {
  async get(): Promise<EnglishClubContent> {
    try {
      const response = await fetch(`/api/app-config?id=${CONFIG_ID}`);
      if (!response.ok) return { ...DEFAULT_ENGLISH_CLUB_CONTENT };
      const payload = await response.json().catch(() => null) as { content?: Partial<EnglishClubContent> } | null;
      return mergeContent(payload?.content);
    } catch (error) {
      console.warn('[EnglishClubContent] Public fetch failed, using defaults:', error);
      return { ...DEFAULT_ENGLISH_CLUB_CONTENT };
    }
  },

  async getForAdmin(): Promise<EnglishClubContent> {
    try {
      const response = await fetch(`/api/app-config?id=${CONFIG_ID}`, { headers: await authHeaders() });
      if (!response.ok) return { ...DEFAULT_ENGLISH_CLUB_CONTENT };
      const payload = await response.json().catch(() => null) as { content?: Partial<EnglishClubContent> } | null;
      return mergeContent(payload?.content);
    } catch (error) {
      console.warn('[EnglishClubContent] Admin fetch failed, using defaults:', error);
      return { ...DEFAULT_ENGLISH_CLUB_CONTENT };
    }
  },

  async save(content: EnglishClubContent): Promise<void> {
    const response = await fetch(`/api/app-config?id=${CONFIG_ID}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...(await authHeaders()) },
      body: JSON.stringify({ content }),
    });
    const payload = await response.json().catch(() => ({})) as Record<string, unknown> & { error?: string };
    if (!response.ok) throw new Error(payload.error || 'Không lưu được nội dung landing page.');
  },
};
