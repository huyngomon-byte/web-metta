import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Globe2,
  GraduationCap,
  Handshake,
  Heart,
  Lightbulb,
  MapPin,
  MessageCircle,
  Mic2,
  Palette,
  PartyPopper,
  Phone,
  Presentation,
  Puzzle,
  Rocket,
  Send,
  Sparkles,
  SmilePlus,
  Sprout,
  Star,
  Swords,
  Target,
  Trophy,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { BRAND_LOGOS, DEFAULT_DEAL_CURRENCY, leadStatuses } from '@/lib/constants';
import { publicLeadService } from '@/services/publicLeadService';
import { publicCmsService } from '@/services/publicCmsService';
import { pages as seedPages, sections as seedSections } from '@/data/seed';
import type { PageSection } from '@/types/cms';

const GCC_PAGE_SLUG = 'clb-tieng-anh';

const heroStatCardClass = 'flex min-h-[112px] min-w-0 flex-col rounded-2xl border border-white/65 bg-white/5 px-4 py-3.5 shadow-sm backdrop-blur';
const heroStatLabelClass = 'mb-2 flex min-w-0 items-center gap-1.5 text-[#16A9D8]';
const heroStatLabelTextClass = 'truncate text-[10px] font-bold uppercase tracking-wider text-white/60';
const heroStatValueClass = 'min-w-0 break-words text-[13.5px] font-extrabold leading-snug text-white sm:text-sm';
const HERO_STAT_LABELS = ['Lịch học', 'Giáo viên', 'Kết quả'];
const GCC_PAGE_FALLBACK_ID = 'page-global-citizen-club';
const GCC_SECTION_TYPES = [
  'GCC Hero', 'GCC Hooks', 'GCC Problems', 'GCC Why Club', 'GCC Quick Info', 'GCC Ages', 'GCC Activities', 'GCC Form',
] as const;

type GccSectionType = typeof GCC_SECTION_TYPES[number];

function isGccSectionType(type: PageSection['type']): type is GccSectionType {
  return (GCC_SECTION_TYPES as readonly string[]).includes(type);
}

function fallbackGccSections() {
  return seedSections
    .filter((section) => section.pageId === GCC_PAGE_FALLBACK_ID && section.visible && isGccSectionType(section.type))
    .sort((a, b) => a.order - b.order);
}

function parseObj<T extends object>(json: string | undefined, fallback: T): T {
  if (!json) return fallback;
  try {
    const parsed = JSON.parse(json);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? { ...fallback, ...parsed } : fallback;
  } catch {
    return fallback;
  }
}

type Theme = 'orange' | 'cyan' | 'mint' | 'yellow' | 'navy';

const THEME: Record<Theme, { bg: string; text: string }> = {
  orange: { bg: '#FFF0E8', text: '#F05A1A' },
  cyan: { bg: '#E8F7FD', text: '#00A6D6' },
  mint: { bg: '#E9FBF3', text: '#0E9F7C' },
  yellow: { bg: '#FFF7E0', text: '#D98A00' },
  navy: { bg: '#E9EEFB', text: '#002F5F' },
};

const VIVID: Record<Theme, string> = {
  mint: '#12B888',
  orange: '#F05A1A',
  yellow: '#F0A400',
  cyan: '#00A6D6',
  navy: '#173A66',
};

function asTheme(value: string | undefined): Theme {
  return value && value in VIVID ? (value as Theme) : 'orange';
}

const ICON_MAP: Record<string, LucideIcon> = {
  ClipboardCheck, CalendarCheck, MessageCircle, SmilePlus, Presentation, GraduationCap,
  Clock, Star, Users, PartyPopper, Sprout, Rocket, Mic2, BookOpen, Globe2, Swords,
  Send, Sparkles, Heart, Target, Trophy, CheckCircle2, Lightbulb, Palette, Handshake, Puzzle,
};

function asIcon(name: string | undefined, fallback: LucideIcon = Star): LucideIcon {
  return (name && ICON_MAP[name]) || fallback;
}

type EnglishClubHookItem = { title: string; cta: string; icon: string; theme: string };
type EnglishClubProblemItem = { text: string; icon: string; theme: string };
type EnglishClubWhyClubColumn = { title: string; points: string[] };
const WHY_CLUB_COLORS = ['#5B9BD5', '#F4878E', '#5FB37B', '#F0A400'] as const;
type EnglishClubQuickInfoItem = { text: string; icon: string; theme: string };
type EnglishClubAgeCard = { level: string; grade: string; blurb: string; tracks: string[]; icon: string; theme: string };

type EnglishClubContent = {
  heroKicker: string;
  heroTitle: string;
  heroSubtitle: string;
  heroDesc: string;
  heroCtaPrimary: string;
  heroCtaSecondary: string;
  heroBadges: string[];
  heroSlides: string[];
  hookSectionTitle: string;
  hooks: EnglishClubHookItem[];
  problemsSectionTitle: string;
  problems: EnglishClubProblemItem[];
  whyClubSectionTitle: string;
  whyClub: EnglishClubWhyClubColumn[];
  quickInfo: EnglishClubQuickInfoItem[];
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
  formBadge: string;
  formBullets: string[];
  hotline: string;
  address: string;
  footerTagline: string;
};

const DEFAULT_ENGLISH_CLUB_CONTENT: EnglishClubContent = {
  heroKicker: 'English Project Club',
  heroTitle: 'Global Citizen Club',
  heroSubtitle: 'Học tiếng Anh qua trải nghiệm thế giới',
  heroDesc: 'CLB tiếng Anh giúp con tự tin giao tiếp, kể chuyện, thuyết trình, làm dự án và khám phá thế giới bằng tiếng Anh.',
  heroCtaPrimary: 'Đăng ký trải nghiệm miễn phí',
  heroCtaSecondary: 'Xem hoạt động của con',
  heroBadges: ['8 buổi học', '100% giáo viên nước ngoài', 'Showcase cuối khóa'],
  heroSlides: ['/brand/metta-summer-hero-4x3.jpg', '/brand/workshop-kids.jpg', '/brand/hero-classroom.png'],
  hookSectionTitle: 'Ba mẹ nhận ngay 2 quyền lợi miễn phí',
  hooks: [
    { title: 'Test trình độ tiếng Anh 1-1 với giáo viên nước ngoài miễn phí', cta: 'Đăng ký test miễn phí', icon: 'ClipboardCheck', theme: 'orange' },
    { title: '2 buổi tham gia CLB tiếng Anh miễn phí', cta: 'Giữ chỗ học thử', icon: 'CalendarCheck', theme: 'cyan' },
  ],
  problemsSectionTitle: 'Có phải ba mẹ đang muốn con...',
  problems: [
    { text: 'Dám nói tiếng Anh tự tin hơn', icon: 'MessageCircle', theme: 'orange' },
    { text: 'Không còn học tiếng Anh khô khan', icon: 'SmilePlus', theme: 'yellow' },
    { text: 'Biết trình bày ý tưởng rõ ràng', icon: 'Presentation', theme: 'cyan' },
    { text: 'Có môi trường luyện nói với giáo viên nước ngoài', icon: 'GraduationCap', theme: 'mint' },
  ],
  whyClubSectionTitle: 'Tại sao nên chọn Global Citizen Club?',
  whyClub: [
    { title: 'Năng lực tiếng Anh', points: ['Tiếp xúc học liệu thực tế', 'Luyện tập phát triển ngôn ngữ'] },
    { title: 'Chơi mà học', points: ['Khám phá kiến thức qua truyện, dự án, hoạt động'] },
    { title: 'Kỹ năng thế kỷ 21', points: ['Tự tin, kỷ luật, sáng tạo, phản biện', 'Hợp tác và giao tiếp hiệu quả'] },
    { title: 'Kết nối đa văn hóa', points: ['Kết bạn mới, khám phá đam mê mới', 'Tìm hiểu văn hóa qua trải nghiệm VR'] },
  ],
  quickInfo: [
    { text: '8 buổi học', icon: 'Clock', theme: 'orange' },
    { text: '1.5 giờ/buổi', icon: 'Star', theme: 'yellow' },
    { text: '100% giáo viên nước ngoài', icon: 'GraduationCap', theme: 'cyan' },
    { text: 'Lớp nhỏ 10-15 học sinh', icon: 'Users', theme: 'mint' },
    { text: 'Có Showcase cuối khóa', icon: 'PartyPopper', theme: 'navy' },
  ],
  agesSectionTitle: 'Global Citizen Club dành cho ai?',
  agesSectionDesc: '3 độ tuổi, mỗi con một lộ trình vừa sức.',
  ageCards: [
    { level: 'Kid', grade: 'Lớp 1-2', blurb: 'Làm quen tiếng Anh vui nhộn', tracks: ['Young Orator', 'Storytelling', 'PBL'], icon: 'Sprout', theme: 'mint' },
    { level: 'Junior', grade: 'Lớp 3-5', blurb: 'Thuyết trình & kể chuyện', tracks: ['Young Orator', 'Storytelling', 'PBL'], icon: 'Rocket', theme: 'orange' },
    { level: 'Senior', grade: 'Lớp 6-7', blurb: 'Tranh biện & nghiên cứu', tracks: ['TED Talks', 'Debate'], icon: 'Mic2', theme: 'cyan' },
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
  formBadge: 'MIỄN PHÍ 100%',
  formBullets: ['Tư vấn lộ trình học phù hợp', 'Kiểm tra năng lực đầu vào miễn phí', 'Đồng hành cùng phụ huynh trong quá trình học'],
  hotline: '0940 446 661',
  address: 'METTA Hà Đông',
  footerTagline: 'Giỏi ngoại ngữ, giàu kỹ năng, lãnh đạo tương lai',
};

function buildGccContent(sections: PageSection[]): EnglishClubContent {
  const content: EnglishClubContent = { ...DEFAULT_ENGLISH_CLUB_CONTENT };

  sections.forEach((section) => {
    switch (section.type) {
      case 'GCC Hero': {
        const extra = parseObj<{ kicker?: string; badges?: string[]; slides?: string[] }>(section.extraData, {});
        content.heroKicker = extra.kicker ?? content.heroKicker;
        if (extra.badges?.length === 3) content.heroBadges = extra.badges;
        if (extra.slides?.length) content.heroSlides = extra.slides;
        content.heroTitle = section.title || content.heroTitle;
        content.heroSubtitle = section.subtitle ?? content.heroSubtitle;
        content.heroDesc = section.description ?? content.heroDesc;
        content.heroCtaPrimary = section.buttonText || content.heroCtaPrimary;
        content.heroCtaSecondary = section.button2Text || content.heroCtaSecondary;
        break;
      }
      case 'GCC Hooks': {
        const extra = parseObj<{ items?: EnglishClubHookItem[] }>(section.extraData, {});
        content.hookSectionTitle = section.title || content.hookSectionTitle;
        if (extra.items?.length === 2) content.hooks = extra.items;
        break;
      }
      case 'GCC Problems': {
        const extra = parseObj<{ items?: EnglishClubProblemItem[] }>(section.extraData, {});
        content.problemsSectionTitle = section.title || content.problemsSectionTitle;
        if (extra.items?.length === 4) content.problems = extra.items;
        break;
      }
      case 'GCC Why Club': {
        const extra = parseObj<{ columns?: EnglishClubWhyClubColumn[] }>(section.extraData, {});
        content.whyClubSectionTitle = section.title || content.whyClubSectionTitle;
        if (extra.columns?.length === 4) content.whyClub = extra.columns;
        break;
      }
      case 'GCC Quick Info': {
        const extra = parseObj<{ items?: EnglishClubQuickInfoItem[] }>(section.extraData, {});
        if (extra.items?.length === 5) content.quickInfo = extra.items;
        break;
      }
      case 'GCC Ages': {
        const extra = parseObj<{ cards?: EnglishClubAgeCard[] }>(section.extraData, {});
        content.agesSectionTitle = section.title || content.agesSectionTitle;
        content.agesSectionDesc = section.subtitle ?? content.agesSectionDesc;
        if (extra.cards?.length === 3) content.ageCards = extra.cards;
        break;
      }
      case 'GCC Activities': {
        const extra = parseObj<{
          classTitle?: string; classDesc?: string; classCenter?: string; classItems?: string[];
          homeTitle?: string; homeDesc?: string; homeCenter?: string; homeItems?: string[];
        }>(section.extraData, {});
        content.classActivitiesTitle = extra.classTitle || content.classActivitiesTitle;
        content.classActivitiesDesc = extra.classDesc || content.classActivitiesDesc;
        content.classActivitiesCenter = extra.classCenter || content.classActivitiesCenter;
        if (extra.classItems?.length === 6) content.classActivities = extra.classItems;
        content.homeActivitiesTitle = extra.homeTitle || content.homeActivitiesTitle;
        content.homeActivitiesDesc = extra.homeDesc || content.homeActivitiesDesc;
        content.homeActivitiesCenter = extra.homeCenter || content.homeActivitiesCenter;
        if (extra.homeItems?.length === 6) content.homeActivities = extra.homeItems;
        break;
      }
      case 'GCC Form': {
        const extra = parseObj<{ badge?: string; bullets?: string[]; hotline?: string; address?: string; footerTagline?: string }>(section.extraData, {});
        content.formTitle = section.title || content.formTitle;
        content.formDesc = section.subtitle ?? content.formDesc;
        content.formBadge = extra.badge || content.formBadge;
        if (extra.bullets?.length === 3) content.formBullets = extra.bullets;
        content.hotline = extra.hotline || content.hotline;
        content.address = extra.address || content.address;
        content.footerTagline = extra.footerTagline || content.footerTagline;
        break;
      }
      default:
        break;
    }
  });

  return content;
}

const FORM_ID = 'global-citizen-club-landing';
const COURSE_NAME = 'Global Citizen Club';
const CLUB_DEAL_SIZE = 499000;

const OFFERS = {
  test: 'Test trình độ 1-1 miễn phí',
  trial: '2 buổi Global Citizen Club miễn phí',
} as const;

const phoneRegex = /^0(3|5|7|8|9|1[2689])\d{8}$/;

function normalizePhone(phone: string) {
  return phone.replace(/[\s.\-()]/g, '').replace(/^\+84/, '0');
}

const BUBBLE_COLORS = ['#F4878E', '#F0B429', '#F4A97E', '#5FB37B', '#4FC3C0', '#5B9BD5'] as const;

type FormState = {
  parentName: string;
  studentName: string;
  studentClass: string;
  phone: string;
  offer: string;
};

function SectionHeader({ title, desc, inverted = false, align = 'center' }: {
  title: string;
  desc?: string;
  inverted?: boolean;
  align?: 'center' | 'left';
}) {
  return (
    <div className={align === 'center' ? 'mx-auto max-w-[680px] text-center' : 'max-w-[640px]'}>
      <h2 className={`font-montserrat text-[28px] font-extrabold leading-tight sm:text-[38px] ${inverted ? 'text-white' : 'text-navy-deep'}`}>
        {title}
      </h2>
      {desc && <p className={`mt-3 text-[15px] font-semibold leading-7 ${inverted ? 'text-white/70' : 'text-on-surface-variant'}`}>{desc}</p>}
    </div>
  );
}

function IconBubble({ icon: Icon, theme, size = 'md' }: { icon: LucideIcon; theme: Theme; size?: 'sm' | 'md' | 'lg' }) {
  const dims = size === 'lg' ? 'h-16 w-16' : size === 'sm' ? 'h-10 w-10' : 'h-12 w-12';
  const iconSize = size === 'lg' ? 28 : size === 'sm' ? 18 : 23;
  return (
    <span className={`flex ${dims} shrink-0 items-center justify-center rounded-full text-white`} style={{ background: VIVID[theme] }}>
      <Icon size={iconSize} />
    </span>
  );
}

function CompactCard({ icon: Icon, theme, title, desc, badge }: { icon: LucideIcon; theme: Theme; title: string; desc?: string; badge?: string }) {
  return (
    <div className="relative overflow-hidden rounded-2xl p-3.5 shadow-sm sm:p-4" style={{ background: VIVID[theme] }}>
      <div className="absolute -right-4 -top-4 h-16 w-16 rounded-full bg-white/10" />
      {badge && (
        <span className="relative block font-montserrat text-[18px] font-black leading-none text-white/35">{badge}</span>
      )}
      <div className={`relative flex items-center gap-2.5 ${badge ? 'mt-2' : ''}`}>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/20 sm:h-10 sm:w-10">
          <Icon size={18} className="text-white" />
        </span>
        <div className="min-w-0">
          <p className="text-[12.5px] font-extrabold leading-snug text-white sm:text-[13.5px]">{title}</p>
          {desc && <p className="mt-0.5 text-[11px] font-semibold leading-snug text-white/75">{desc}</p>}
        </div>
      </div>
    </div>
  );
}

function BubbleCluster({ centerLabel, items }: { centerLabel: string; items: ReadonlyArray<string> }) {
  const radius = 36;
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[300px] sm:max-w-[420px]">
      <div className="absolute inset-[14%] rounded-full bg-[#BFF3E8]" />
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" aria-hidden="true">
        {items.map((label, index) => {
          const angle = (-90 + (360 / items.length) * index) * (Math.PI / 180);
          const x = 50 + radius * Math.cos(angle);
          const y = 50 + radius * Math.sin(angle);
          return <line key={label} x1={50} y1={50} x2={x} y2={y} stroke="#0E9F7C" strokeDasharray="2.2 2.2" strokeWidth={0.6} />;
        })}
      </svg>
      <div className="absolute left-1/2 top-1/2 flex h-[36%] w-[36%] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-navy-deep p-3 text-center shadow-lg">
        <p className="text-[12px] font-extrabold leading-tight text-white sm:text-[14px]">{centerLabel}</p>
      </div>
      {items.map((label, index) => {
        const angle = (-90 + (360 / items.length) * index) * (Math.PI / 180);
        const x = 50 + radius * Math.cos(angle);
        const y = 50 + radius * Math.sin(angle);
        return (
          <div
            key={label}
            className="absolute flex h-[27%] w-[27%] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full p-1.5 text-center shadow-md"
            style={{ left: `${x}%`, top: `${y}%`, background: BUBBLE_COLORS[index % BUBBLE_COLORS.length] }}
          >
            <p className="text-[10.5px] font-extrabold leading-tight text-white sm:text-[12.5px]">{label}</p>
          </div>
        );
      })}
    </div>
  );
}

function EnglishClubLeadForm({ selectedOffer }: { selectedOffer: string }) {
  const [form, setForm] = useState<FormState>({
    parentName: '',
    studentName: '',
    studentClass: '',
    phone: '',
    offer: selectedOffer || OFFERS.test,
  });
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!selectedOffer) return;
    setForm((current) => ({ ...current, offer: selectedOffer }));
  }, [selectedOffer]);

  const set = (key: keyof FormState, value: string) => {
    if (error) setError('');
    setForm((current) => ({ ...current, [key]: value }));
  };

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setDone(false);
    const formData = new FormData(event.currentTarget);
    const parentName = form.parentName.trim();
    const studentName = form.studentName.trim();
    const phone = normalizePhone(form.phone);

    if (!parentName) {
      setError('Vui lòng nhập họ tên phụ huynh.');
      return;
    }
    if (!studentName) {
      setError('Vui lòng nhập tên bé.');
      return;
    }
    if (!phoneRegex.test(phone)) {
      setError('Vui lòng nhập số điện thoại phụ huynh hợp lệ.');
      return;
    }

    setLoading(true);
    try {
      await publicLeadService.submit(
        {
          fullName: studentName,
          parentName,
          studentName,
          phone,
          age: form.studentClass,
          contactType: 'parent',
          interestedCourse: COURSE_NAME,
          source: 'Website',
          status: leadStatuses[0],
          dealSize: CLUB_DEAL_SIZE,
          expectedRevenue: CLUB_DEAL_SIZE,
          dealCurrency: DEFAULT_DEAL_CURRENCY,
          dealPackage: '499k/tháng · Global Citizen Club · 8 buổi · 1.5h/buổi',
          initialNote: `Landing Global Citizen Club - ${form.offer}${form.studentClass ? ` - Lớp: ${form.studentClass}` : ''}`,
          tags: ['global-citizen-club', 'foreign-teacher', form.offer],
          metaContentName: 'Global Citizen Club 499k',
          company: String(formData.get('company') || ''),
          website: String(formData.get('website') || ''),
        },
        FORM_ID,
      );
      setDone(true);
      setForm({
        parentName: '',
        studentName: '',
        studentClass: '',
        phone: '',
        offer: selectedOffer || OFFERS.test,
      });
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Không gửi được thông tin. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <div className="grid min-h-[420px] place-items-center rounded-3xl bg-white p-6 text-center shadow-card">
        <div>
          <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 size={42} />
          </div>
          <h3 className="font-montserrat text-[24px] font-extrabold text-navy-deep">METTA đã nhận thông tin!</h3>
          <p className="mt-3 max-w-[400px] text-[15px] font-semibold leading-7 text-on-surface-variant">
            METTA sẽ liên hệ tư vấn lịch test và lịch học thử phù hợp cho bé trong thời gian sớm nhất.
          </p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-3xl bg-white p-5 shadow-card sm:p-7" noValidate>
      <input className="hidden" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <input className="hidden" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <div className="grid gap-4">
        <div>
          <label className="text-[13px] font-extrabold text-navy-deep">Họ tên phụ huynh *</label>
          <input
            value={form.parentName}
            onChange={(event) => set('parentName', event.target.value)}
            placeholder="VD: Nguyễn Thị Hương"
            autoComplete="name"
            className="mt-1.5 h-12 w-full rounded-xl border border-outline-variant px-3 text-[14px] font-semibold outline-none transition placeholder:text-slate-400 focus:border-cta-orange"
            required
          />
        </div>
        <div>
          <label className="text-[13px] font-extrabold text-navy-deep">Họ tên bé *</label>
          <input
            value={form.studentName}
            onChange={(event) => set('studentName', event.target.value)}
            placeholder="VD: Nguyễn Minh Anh"
            className="mt-1.5 h-12 w-full rounded-xl border border-outline-variant px-3 text-[14px] font-semibold outline-none transition placeholder:text-slate-400 focus:border-cta-orange"
            required
          />
        </div>
        <div>
          <label className="text-[13px] font-extrabold text-navy-deep">Lớp của bé</label>
          <input
            value={form.studentClass}
            onChange={(event) => set('studentClass', event.target.value)}
            placeholder="VD: Lớp 3"
            className="mt-1.5 h-12 w-full rounded-xl border border-outline-variant px-3 text-[14px] font-semibold outline-none transition placeholder:text-slate-400 focus:border-cta-orange"
          />
        </div>
        <div>
          <label className="text-[13px] font-extrabold text-navy-deep">Số điện thoại phụ huynh *</label>
          <input
            value={form.phone}
            onChange={(event) => set('phone', event.target.value)}
            placeholder="090 123 4567"
            inputMode="tel"
            autoComplete="tel"
            className="mt-1.5 h-12 w-full rounded-xl border border-outline-variant px-3 text-[14px] font-semibold outline-none transition placeholder:text-slate-400 focus:border-cta-orange"
            required
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex h-[54px] items-center justify-center gap-2 rounded-2xl bg-cta-orange px-6 text-[15px] font-extrabold text-white shadow-lg shadow-cta-orange/25 transition hover:-translate-y-0.5 hover:opacity-95 disabled:opacity-60"
        >
          {loading ? <Sparkles className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
          {loading ? 'Đang gửi...' : 'Đăng ký tư vấn'}
        </button>
        {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-center text-[14px] font-bold text-red-600">{error}</p>}
      </div>
    </form>
  );
}

export default function EnglishClubLanding() {
  const [selectedOffer, setSelectedOffer] = useState<string>(OFFERS.test);
  const [sections, setSections] = useState<PageSection[] | null>(null);
  const [heroSlideIndex, setHeroSlideIndex] = useState(0);
  const content = useMemo(() => buildGccContent(sections ?? fallbackGccSections()), [sections]);

  useEffect(() => {
    let active = true;
    async function load() {
      const page = await publicCmsService.getPageBySlug(GCC_PAGE_SLUG)
        || await publicCmsService.getPage(GCC_PAGE_FALLBACK_ID)
        || seedPages.find((item) => item.id === GCC_PAGE_FALLBACK_ID);
      if (!page) {
        if (active) setSections(fallbackGccSections());
        return;
      }
      const items = await publicCmsService.getVisibleSections(page.id);
      const split = items.filter((item) => isGccSectionType(item.type)).sort((a, b) => a.order - b.order);
      if (active) setSections(split.length ? split : fallbackGccSections());
    }
    load().catch(() => {
      if (active) setSections(fallbackGccSections());
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (heroSlideIndex >= content.heroSlides.length) setHeroSlideIndex(0);
  }, [heroSlideIndex, content.heroSlides.length]);

  useEffect(() => {
    if (content.heroSlides.length <= 1) return;
    const timer = window.setInterval(() => {
      setHeroSlideIndex((current) => (current + 1) % content.heroSlides.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [content.heroSlides.length]);

  const scrollTo = (id: string, offer?: string) => {
    if (offer) setSelectedOffer(offer);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const hooks = content.hooks.map((item) => ({ ...item, Icon: asIcon(item.icon, ClipboardCheck), theme: asTheme(item.theme) }));
  const problems = content.problems.map((item) => ({ ...item, Icon: asIcon(item.icon, MessageCircle), theme: asTheme(item.theme) }));
  const whyClub = content.whyClub.map((col, index) => ({ ...col, color: WHY_CLUB_COLORS[index % WHY_CLUB_COLORS.length] }));
  const quickInfo = content.quickInfo.map((item) => ({ ...item, Icon: asIcon(item.icon, Clock), theme: asTheme(item.theme) }));
  const ageRows = content.ageCards.map((card) => ({ ...card, Icon: asIcon(card.icon, Sprout), theme: asTheme(card.theme) }));

  return (
    <div className="min-h-screen bg-white text-navy-deep">
      <header className="fixed top-0 z-[100] h-[72px] w-full border-b border-navy-deep/10 bg-pure-white/95 shadow-sm backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-[1180px] items-center justify-between px-5 sm:px-6 lg:px-4">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              scrollTo('top');
            }}
            className="inline-flex items-center"
            aria-label="METTA Academy"
          >
            <img src={BRAND_LOGOS.onWhite} alt="METTA Academy" className="h-12 w-auto" />
          </a>
          <nav className="hidden items-center gap-7 text-[14px] font-bold text-navy-deep md:flex">
            <a className="transition hover:text-cta-orange" href="#free">Ưu đãi</a>
            <a className="transition hover:text-cta-orange" href="#ages">Độ tuổi</a>
            <a className="transition hover:text-cta-orange" href="#experience">Hoạt động</a>
          </nav>
          <button
            type="button"
            onClick={() => scrollTo('english-club-form', OFFERS.test)}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-cta-orange px-4 text-[13px] font-extrabold text-white shadow-lg shadow-cta-orange/20 transition hover:opacity-95"
          >
            Đăng ký miễn phí
            <ArrowRight size={16} />
          </button>
        </div>
      </header>

      <main id="top">
        {/* 1. HERO — full-bleed background slider */}
        <section className="relative overflow-hidden pt-[72px]" style={{ minHeight: 'clamp(560px, 42vw, 780px)' }}>
          <div className="absolute inset-0">
            {content.heroSlides.map((src, index) => (
              <img
                key={src}
                src={src}
                alt="Học viên METTA học tiếng Anh cùng giáo viên nước ngoài"
                className="absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-1000"
                style={{ opacity: index === heroSlideIndex ? 1 : 0 }}
              />
            ))}
            <div className="absolute inset-0 hidden md:block" style={{ background: 'linear-gradient(90deg, rgba(8,45,82,0.9) 0%, rgba(8,45,82,0.68) 45%, rgba(8,45,82,0.22) 100%)' }} />
            <div className="absolute inset-0 md:hidden" style={{ background: 'linear-gradient(180deg, rgba(8,45,82,0.88) 0%, rgba(8,45,82,0.78) 60%, rgba(8,45,82,0.6) 100%)' }} />
          </div>

          <div className="relative z-10 mx-auto flex max-w-[1180px] flex-col px-5 pt-12 pb-14 sm:px-6 lg:px-4 lg:pt-14">
            <a
              href="/#programs"
              className="mb-6 inline-flex w-fit items-center gap-2 text-sm font-bold text-white/70 transition-colors hover:text-white"
            >
              <ArrowLeft size={18} /> Quay lại chương trình học
            </a>

            <div
              className="w-full max-w-[600px] p-8 sm:p-9 lg:p-10"
              style={{
                background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.18)',
                borderRadius: '24px',
                backdropFilter: 'blur(10px)',
                WebkitBackdropFilter: 'blur(10px)',
              }}
            >
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cta-orange/30 bg-cta-orange/15 px-3.5 py-2">
                <Sparkles size={15} className="text-cta-orange" />
                <span className="text-[12px] font-bold uppercase tracking-[0.12em] text-cta-orange">{content.heroKicker}</span>
              </div>
              <h1 className="font-montserrat font-extrabold leading-[1.08] text-white" style={{ fontSize: 'clamp(34px, 4vw, 52px)' }}>
                {content.heroTitle}
              </h1>
              <p className="mt-3 font-montserrat text-[18px] font-extrabold text-cta-orange sm:text-[22px]">
                {content.heroSubtitle}
              </p>
              <p className="mt-4 text-[15px] font-semibold leading-[1.8] text-white/80">
                {content.heroDesc}
              </p>

              <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {content.heroBadges.map((label, index) => {
                  const Icon = [Clock, GraduationCap, PartyPopper][index] || Star;
                  return (
                    <div key={label} className={heroStatCardClass}>
                      <div className={heroStatLabelClass}>
                        <Icon size={15} className="shrink-0" />
                        <span className={heroStatLabelTextClass}>{HERO_STAT_LABELS[index] || 'Thông tin'}</span>
                      </div>
                      <p className={heroStatValueClass}>{label}</p>
                    </div>
                  );
                })}
              </div>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => scrollTo('english-club-form', OFFERS.test)}
                  className="inline-flex h-[54px] items-center justify-center gap-2 rounded-2xl bg-cta-orange px-7 text-[14px] font-bold uppercase tracking-wide text-white shadow-lg shadow-cta-orange/25 transition hover:-translate-y-0.5 hover:shadow-xl active:scale-[0.98]"
                >
                  {content.heroCtaPrimary} <ArrowRight size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => scrollTo('experience')}
                  className="inline-flex h-[54px] items-center justify-center rounded-2xl border-2 border-white/50 px-7 text-[14px] font-bold uppercase tracking-wide text-white transition hover:-translate-y-0.5 hover:bg-white hover:text-navy-deep"
                >
                  {content.heroCtaSecondary}
                </button>
              </div>
            </div>
          </div>

          {content.heroSlides.length > 1 && (
            <div className="absolute inset-x-0 bottom-5 z-10 flex justify-center gap-2">
              {content.heroSlides.map((src, index) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setHeroSlideIndex(index)}
                  className={`h-2 rounded-full transition-all ${index === heroSlideIndex ? 'w-6 bg-cta-orange' : 'w-2 bg-white/50 hover:bg-white/80'}`}
                  aria-label={`Xem ảnh ${index + 1}`}
                />
              ))}
            </div>
          )}
        </section>

        {/* 2. KHỐI HOOK ƯU ĐÃI MIỄN PHÍ */}
        <section id="free" className="scroll-mt-24 bg-[#FFF7EC] px-5 py-14 sm:px-6 lg:py-18">
          <div className="mx-auto max-w-[1180px]">
            <SectionHeader title={content.hookSectionTitle} />
            <div className="mt-9 grid gap-6 lg:grid-cols-2">
              {hooks.map((hook, index) => (
                <div key={index} className="relative flex overflow-hidden rounded-3xl bg-white shadow-[0_28px_70px_-44px_rgba(0,0,0,.4)]">
                  <div className="relative flex w-[110px] shrink-0 flex-col items-center justify-center gap-2.5 py-6 text-white sm:w-[130px]" style={{ background: VIVID[hook.theme] }}>
                    <hook.Icon size={32} />
                    <span className="rounded-full bg-white/25 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider">Free</span>
                    <span className="absolute -right-3 -top-3 h-6 w-6 rounded-full bg-[#FFF7EC]" />
                    <span className="absolute -right-3 -bottom-3 h-6 w-6 rounded-full bg-[#FFF7EC]" />
                  </div>
                  <div className="flex flex-1 flex-col justify-center gap-3 border-l-2 border-dashed border-outline-variant/60 p-5 sm:p-6">
                    <span className="text-[11px] font-black uppercase tracking-[0.1em]" style={{ color: VIVID[hook.theme] }}>{`Quyền lợi ${index + 1}`}</span>
                    <h3 className="font-montserrat text-[18px] font-extrabold leading-snug text-navy-deep sm:text-[19px]">{hook.title}</h3>
                    <button
                      type="button"
                      onClick={() => scrollTo('english-club-form', index === 0 ? OFFERS.test : OFFERS.trial)}
                      className="inline-flex h-11 w-fit items-center justify-center gap-2 rounded-full bg-navy-deep px-5 text-[13px] font-extrabold text-white transition hover:bg-cta-orange"
                    >
                      {hook.cta}
                      <ArrowRight size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3. VẤN ĐỀ CỦA BA MẸ */}
        <section className="bg-white px-5 py-14 sm:px-6 lg:py-18">
          <div className="mx-auto max-w-[1180px]">
            <SectionHeader title={content.problemsSectionTitle} />
            <div className="mt-9 grid grid-cols-2 gap-3 lg:grid-cols-4">
              {problems.map((item, index) => (
                <CompactCard
                  key={index}
                  icon={item.Icon}
                  theme={item.theme}
                  title={item.text}
                  badge={String(index + 1).padStart(2, '0')}
                />
              ))}
            </div>
          </div>
        </section>

        {/* 4. TẠI SAO NÊN CHỌN GLOBAL CITIZEN CLUB */}
        <section className="bg-bg-canvas px-5 py-14 sm:px-6 lg:py-18">
          <div className="mx-auto max-w-[1180px]">
            <SectionHeader title={content.whyClubSectionTitle} />
            <div className="mt-9 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {whyClub.map((col, index) => (
                <div key={index}>
                  <div className="rounded-2xl px-3 py-3 text-center shadow-sm" style={{ background: col.color }}>
                    <p className="text-[12.5px] font-extrabold leading-tight text-white sm:text-[14px]">{col.title}</p>
                  </div>
                  <div className="mt-3 rounded-2xl bg-white p-3.5 shadow-sm sm:p-4">
                    <ul className="grid gap-2">
                      {col.points.map((point) => (
                        <li key={point} className="flex items-start gap-1.5">
                          <Star size={12} className="mt-0.5 shrink-0" style={{ color: col.color, fill: col.color }} />
                          <span className="text-[11.5px] font-semibold leading-snug text-on-surface-variant sm:text-[12.5px]">{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. BẢNG THÔNG TIN NHANH */}
        <section className="bg-[#FFF7EC] px-5 py-12 sm:px-6 lg:py-14">
          <div className="mx-auto grid max-w-[1180px] grid-cols-2 gap-3 sm:grid-cols-5">
            {quickInfo.map((item, index) => (
              <div key={index} className="flex flex-col items-center gap-2.5 rounded-2xl bg-white p-4 text-center shadow-sm">
                <IconBubble icon={item.Icon} theme={item.theme} size="sm" />
                <p className="text-[12px] font-extrabold leading-tight text-navy-deep sm:text-[13px]">{item.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 6. DÀNH CHO AI */}
        <section id="ages" className="scroll-mt-24 bg-white px-5 py-14 sm:px-6 lg:py-18">
          <div className="mx-auto max-w-[1180px]">
            <SectionHeader title={content.agesSectionTitle} desc={content.agesSectionDesc} />
            <div className="mt-9 grid gap-4 lg:grid-cols-3">
              {ageRows.map((row, index) => {
                const t = THEME[row.theme];
                return (
                  <article key={index} className="rounded-3xl p-6 shadow-sm transition hover:-translate-y-1" style={{ background: t.bg }}>
                    <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white" style={{ color: t.text }}>
                      <row.Icon size={30} />
                    </span>
                    <h3 className="mt-5 font-montserrat text-[26px] font-extrabold text-navy-deep">{row.level}</h3>
                    <p className="mt-1 text-[13px] font-bold uppercase tracking-[0.06em] text-on-surface-variant">{row.grade}</p>
                    <p className="mt-4 text-[14px] font-semibold leading-6 text-on-surface-variant">{row.blurb}</p>
                    <div className="mt-5 flex flex-wrap gap-2">
                      {row.tracks.map((track) => (
                        <span key={track} className="rounded-full bg-white px-3 py-1.5 text-[12px] font-extrabold text-navy-deep">
                          {track}
                        </span>
                      ))}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* 7. HOẠT ĐỘNG TẠI LỚP */}
        <section id="experience" className="scroll-mt-24 bg-bg-canvas px-5 py-14 sm:px-6 lg:py-18">
          <div className="mx-auto max-w-[1180px]">
            <SectionHeader title={content.classActivitiesTitle} desc={content.classActivitiesDesc} />
            <div className="mt-10">
              <BubbleCluster centerLabel={content.classActivitiesCenter} items={content.classActivities} />
            </div>
          </div>
        </section>

        {/* 8. HOẠT ĐỘNG TẠI NHÀ */}
        <section className="bg-[#FFF7EC] px-5 py-14 sm:px-6 lg:py-18">
          <div className="mx-auto max-w-[1180px]">
            <SectionHeader title={content.homeActivitiesTitle} desc={content.homeActivitiesDesc} />
            <div className="mt-10">
              <BubbleCluster centerLabel={content.homeActivitiesCenter} items={content.homeActivities} />
            </div>
          </div>
        </section>

        {/* 9. FORM ĐĂNG KÝ */}
        <section id="english-club-form" className="scroll-mt-24 px-5 py-14 sm:px-6 lg:py-18" style={{ background: 'linear-gradient(180deg, #002F5F 0%, #001B3D 100%)' }}>
          <div className="mx-auto max-w-[1180px]">
            <div className="grid overflow-hidden rounded-3xl shadow-2xl lg:grid-cols-[0.9fr_1.1fr]">
              <div className="relative overflow-hidden p-8 sm:p-10" style={{ background: 'linear-gradient(135deg, #002F5F 0%, #001B3D 100%)' }}>
                <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/5" />
                <div className="pointer-events-none absolute -bottom-10 -left-10 h-40 w-40 rounded-full bg-cta-orange/10" />
                <div className="relative">
                  <span className="inline-flex items-center gap-2 rounded-full bg-cta-orange/20 px-3.5 py-2 text-[12px] font-black uppercase tracking-[0.1em] text-cta-orange">
                    <span className="h-1.5 w-1.5 rounded-full bg-cta-orange" /> {content.formBadge}
                  </span>
                  <h2 className="mt-5 font-montserrat text-[28px] font-extrabold leading-tight text-white sm:text-[34px]">
                    {content.formTitle}
                  </h2>
                  <p className="mt-4 text-[15px] font-semibold leading-7 text-white/75">
                    {content.formDesc}
                  </p>
                  <div className="mt-7 grid gap-3">
                    {content.formBullets.map((bullet) => (
                      <div key={bullet} className="flex items-start gap-2.5">
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-cta-orange" />
                        <p className="text-[14px] font-semibold text-white/90">{bullet}</p>
                      </div>
                    ))}
                  </div>
                  <div className="mt-8 flex flex-wrap items-center gap-4 text-[13px] font-bold text-white/70">
                    <span className="inline-flex items-center gap-2"><MapPin size={16} className="text-cta-orange" /> {content.address}</span>
                    <a className="inline-flex items-center gap-2 text-white" href={`tel:${content.hotline.replace(/\s/g, '')}`}>
                      <Phone size={16} className="text-cta-orange" /> {content.hotline}
                    </a>
                  </div>
                </div>
              </div>
              <div className="bg-white p-8 sm:p-10">
                <EnglishClubLeadForm selectedOffer={selectedOffer} />
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 13. FOOTER */}
      <footer className="bg-navy-deep px-5 py-10 text-center sm:px-6">
        <img src={BRAND_LOGOS.onBlue} alt="METTA Academy" className="mx-auto h-10 w-auto" />
        <p className="mt-4 font-montserrat text-[17px] font-extrabold text-white">METTA Academy</p>
        <p className="mt-1 text-[13px] font-semibold text-white/60">{content.footerTagline}</p>
      </footer>
    </div>
  );
}
