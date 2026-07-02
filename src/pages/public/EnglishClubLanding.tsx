import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Globe2,
  GraduationCap,
  MapPin,
  MessageCircle,
  Mic2,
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
  Users,
} from 'lucide-react';
import { BRAND_LOGOS, DEFAULT_DEAL_CURRENCY, leadStatuses } from '@/lib/constants';
import { publicLeadService } from '@/services/publicLeadService';
import { publicCmsService } from '@/services/publicCmsService';
import { pages as seedPages, sections as seedSections } from '@/data/seed';
import type { PageSection } from '@/types/cms';

const GCC_PAGE_SLUG = 'clb-tieng-anh';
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

type EnglishClubWhyClubColumn = { title: string; points: string[] };
type EnglishClubAgeCard = { level: string; grade: string; blurb: string; tracks: string[] };

type EnglishClubContent = {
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

const DEFAULT_ENGLISH_CLUB_CONTENT: EnglishClubContent = {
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

function buildGccContent(sections: PageSection[]): EnglishClubContent {
  const content: EnglishClubContent = { ...DEFAULT_ENGLISH_CLUB_CONTENT };

  sections.forEach((section) => {
    switch (section.type) {
      case 'GCC Hero': {
        const extra = parseObj(section.extraData, { kicker: content.heroKicker, badges: content.heroBadges });
        content.heroKicker = extra.kicker ?? content.heroKicker;
        if (extra.badges?.length === 3) content.heroBadges = extra.badges;
        content.heroTitle = section.title || content.heroTitle;
        content.heroSubtitle = section.subtitle ?? content.heroSubtitle;
        content.heroDesc = section.description ?? content.heroDesc;
        content.heroCtaPrimary = section.buttonText || content.heroCtaPrimary;
        content.heroCtaSecondary = section.button2Text || content.heroCtaSecondary;
        break;
      }
      case 'GCC Hooks': {
        const extra = parseObj<{ items?: { title: string; cta: string }[] }>(section.extraData, {});
        content.hookSectionTitle = section.title || content.hookSectionTitle;
        if (extra.items?.length === 2) {
          content.hook1Title = extra.items[0].title || content.hook1Title;
          content.hook1Cta = extra.items[0].cta || content.hook1Cta;
          content.hook2Title = extra.items[1].title || content.hook2Title;
          content.hook2Cta = extra.items[1].cta || content.hook2Cta;
        }
        break;
      }
      case 'GCC Problems': {
        const extra = parseObj<{ items?: string[] }>(section.extraData, {});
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
        const extra = parseObj<{ items?: string[] }>(section.extraData, {});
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
        const extra = parseObj<{ hotline?: string; address?: string; footerTagline?: string }>(section.extraData, {});
        content.formTitle = section.title || content.formTitle;
        content.formDesc = section.subtitle ?? content.formDesc;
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

const HERO_IMAGE = '/brand/metta-summer-hero-4x3.jpg';
const BRAND_WORKSHOP_IMAGE = '/brand/workshop-kids.jpg';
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

const heroBadgeIcons = [Clock, GraduationCap, PartyPopper] as const;

const hookMeta = [
  { icon: ClipboardCheck, offer: OFFERS.test, theme: 'orange', step: 'Quyền lợi 1' },
  { icon: CalendarCheck, offer: OFFERS.trial, theme: 'cyan', step: 'Quyền lợi 2' },
] as const satisfies ReadonlyArray<{ icon: typeof ClipboardCheck; offer: string; theme: Theme; step: string }>;

const problemMeta = [
  { icon: MessageCircle, theme: 'orange' },
  { icon: SmilePlus, theme: 'yellow' },
  { icon: Presentation, theme: 'cyan' },
  { icon: GraduationCap, theme: 'mint' },
] as const satisfies ReadonlyArray<{ icon: typeof MessageCircle; theme: Theme }>;

const whyClubColors = ['#5B9BD5', '#F4878E', '#5FB37B', '#F0A400'] as const;

const quickInfoMeta = [
  { icon: Clock, theme: 'orange' },
  { icon: Star, theme: 'yellow' },
  { icon: GraduationCap, theme: 'cyan' },
  { icon: Users, theme: 'mint' },
  { icon: PartyPopper, theme: 'navy' },
] as const satisfies ReadonlyArray<{ icon: typeof Clock; theme: Theme }>;

const ageMeta = [
  { icon: Sprout, theme: 'mint' },
  { icon: Rocket, theme: 'orange' },
  { icon: Mic2, theme: 'cyan' },
] as const satisfies ReadonlyArray<{ icon: typeof Sprout; theme: Theme }>;

const BUBBLE_COLORS = ['#F4878E', '#F0B429', '#F4A97E', '#5FB37B', '#4FC3C0', '#5B9BD5'] as const;

type FormState = {
  parentName: string;
  studentName: string;
  phone: string;
  age: string;
  goal: string;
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

function IconBubble({ icon: Icon, theme, size = 'md' }: { icon: typeof Sprout; theme: Theme; size?: 'sm' | 'md' | 'lg' }) {
  const dims = size === 'lg' ? 'h-16 w-16' : size === 'sm' ? 'h-10 w-10' : 'h-12 w-12';
  const iconSize = size === 'lg' ? 28 : size === 'sm' ? 18 : 23;
  return (
    <span className={`flex ${dims} shrink-0 items-center justify-center rounded-full text-white`} style={{ background: VIVID[theme] }}>
      <Icon size={iconSize} />
    </span>
  );
}

function CompactCard({ icon: Icon, theme, title, desc, badge }: { icon: typeof Sprout; theme: Theme; title: string; desc?: string; badge?: string }) {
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
    phone: '',
    age: '',
    goal: '',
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
          age: form.age,
          contactType: 'parent',
          interestedCourse: COURSE_NAME,
          source: 'Website',
          status: leadStatuses[0],
          dealSize: CLUB_DEAL_SIZE,
          expectedRevenue: CLUB_DEAL_SIZE,
          dealCurrency: DEFAULT_DEAL_CURRENCY,
          dealPackage: '499k/tháng · Global Citizen Club · 8 buổi · 1.5h/buổi',
          targetGoal: form.goal,
          initialNote: `Landing Global Citizen Club - ${form.offer}${form.age ? ` - Lớp: ${form.age}` : ''}${form.goal ? ` - Ghi chú: ${form.goal}` : ''}`,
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
        phone: '',
        age: '',
        goal: '',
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
        <div className="grid gap-4 sm:grid-cols-2">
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
              placeholder="VD: Minh Anh"
              className="mt-1.5 h-12 w-full rounded-xl border border-outline-variant px-3 text-[14px] font-semibold outline-none transition placeholder:text-slate-400 focus:border-cta-orange"
              required
            />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-[13px] font-extrabold text-navy-deep">Số điện thoại *</label>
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
          <div>
            <label className="text-[13px] font-extrabold text-navy-deep">Lớp của học sinh</label>
            <input
              value={form.age}
              onChange={(event) => set('age', event.target.value)}
              placeholder="VD: Lớp 3"
              className="mt-1.5 h-12 w-full rounded-xl border border-outline-variant px-3 text-[14px] font-semibold outline-none transition placeholder:text-slate-400 focus:border-cta-orange"
            />
          </div>
        </div>
        <div>
          <label className="text-[13px] font-extrabold text-navy-deep">Ghi chú nếu có</label>
          <textarea
            value={form.goal}
            onChange={(event) => set('goal', event.target.value)}
            placeholder="VD: khung giờ học phù hợp, mong muốn của ba mẹ..."
            rows={3}
            className="mt-1.5 w-full resize-none rounded-xl border border-outline-variant px-3 py-3 text-[14px] font-semibold outline-none transition placeholder:text-slate-400 focus:border-cta-orange"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex h-[54px] items-center justify-center gap-2 rounded-2xl bg-cta-orange px-6 text-[15px] font-extrabold text-white shadow-lg shadow-cta-orange/25 transition hover:-translate-y-0.5 hover:opacity-95 disabled:opacity-60"
        >
          {loading ? <Sparkles className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
          {loading ? 'Đang gửi...' : 'Nhận tư vấn miễn phí'}
        </button>
        {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-center text-[14px] font-bold text-red-600">{error}</p>}
      </div>
    </form>
  );
}

export default function EnglishClubLanding() {
  const [selectedOffer, setSelectedOffer] = useState<string>(OFFERS.test);
  const [sections, setSections] = useState<PageSection[] | null>(null);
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

  const scrollTo = (id: string, offer?: string) => {
    if (offer) setSelectedOffer(offer);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const hooks = hookMeta.map((meta, index) => ({
    ...meta,
    title: index === 0 ? content.hook1Title : content.hook2Title,
    cta: index === 0 ? content.hook1Cta : content.hook2Cta,
  }));

  const problems = problemMeta.map((meta, index) => ({ ...meta, title: content.problems[index] || '' }));
  const whyClub = content.whyClub.map((col, index) => ({ ...col, color: whyClubColors[index] }));
  const quickInfo = quickInfoMeta.map((meta, index) => ({ ...meta, label: content.quickInfo[index] || '' }));
  const ageRows = content.ageCards.map((card, index) => ({ ...card, ...ageMeta[index] }));

  return (
    <div className="min-h-screen bg-white text-navy-deep">
      <header className="fixed top-0 z-[100] h-[72px] w-full border-b border-navy-deep/10 bg-pure-white/95 shadow-sm backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-[1180px] items-center justify-between px-5 sm:px-6 lg:px-4">
          <a href="/" className="inline-flex items-center" aria-label="METTA Academy">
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
        {/* 1. HERO */}
        <section className="relative overflow-hidden pt-[72px]" style={{ background: 'linear-gradient(180deg, #FFF7EC 0%, #E8F7FD 100%)' }}>
          <div className="mx-auto grid max-w-[1180px] items-center gap-10 px-5 py-12 sm:px-6 lg:grid-cols-2 lg:gap-8 lg:px-4 lg:py-20">
            <div>
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cta-orange/25 bg-cta-orange/10 px-3.5 py-2">
                <Sparkles size={15} className="text-cta-orange" />
                <span className="text-[12px] font-bold uppercase tracking-[0.12em] text-cta-orange">{content.heroKicker}</span>
              </div>
              <h1 className="font-montserrat font-extrabold leading-[1.08] text-navy-deep" style={{ fontSize: 'clamp(34px, 4vw, 54px)' }}>
                {content.heroTitle}
              </h1>
              <p className="mt-3 font-montserrat text-[18px] font-extrabold text-cta-orange sm:text-[22px]">
                {content.heroSubtitle}
              </p>
              <p className="mt-4 max-w-[480px] text-[15px] font-semibold leading-[1.8] text-on-surface-variant">
                {content.heroDesc}
              </p>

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
                  className="inline-flex h-[54px] items-center justify-center rounded-2xl border-2 border-navy-deep/20 px-7 text-[14px] font-bold uppercase tracking-wide text-navy-deep transition hover:-translate-y-0.5 hover:bg-white"
                >
                  {content.heroCtaSecondary}
                </button>
              </div>

              <div className="mt-7 flex flex-wrap gap-2.5">
                {content.heroBadges.map((label, index) => {
                  const Icon = heroBadgeIcons[index] || Star;
                  return (
                    <span key={label} className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-2 shadow-sm">
                      <Icon size={15} className="text-cta-orange" />
                      <span className="text-[12px] font-extrabold text-navy-deep">{label}</span>
                    </span>
                  );
                })}
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-[420px] lg:max-w-[460px]">
              <div className="overflow-hidden rounded-[36px] shadow-xl ring-4 ring-white">
                <img src={HERO_IMAGE} alt="Học viên METTA học tiếng Anh cùng giáo viên nước ngoài" className="aspect-[4/5] w-full object-cover" />
              </div>
              <span className="absolute -left-4 top-10 flex h-14 w-14 rotate-[-8deg] items-center justify-center rounded-full bg-white text-accent-cyan shadow-lg sm:h-16 sm:w-16">
                <Globe2 size={26} />
              </span>
              <span className="absolute -right-3 top-24 flex h-12 w-12 rotate-6 items-center justify-center rounded-full bg-cta-orange text-white shadow-lg sm:h-14 sm:w-14">
                <Mic2 size={22} />
              </span>
              <span className="absolute -left-3 bottom-24 flex h-12 w-12 rotate-[-6deg] items-center justify-center rounded-full bg-[#F0A400] text-white shadow-lg sm:h-14 sm:w-14">
                <BookOpen size={20} />
              </span>
              <span className="absolute -right-4 bottom-8 flex h-14 w-14 rotate-3 items-center justify-center rounded-full bg-[#12B888] text-white shadow-lg sm:h-16 sm:w-16">
                <Star size={24} />
              </span>
              <span className="absolute left-1/2 -top-5 flex h-11 w-11 -translate-x-1/2 items-center justify-center rounded-full bg-white text-cta-orange shadow-lg">
                <Puzzle size={18} />
              </span>
            </div>
          </div>
        </section>

        {/* 2. KHỐI HOOK ƯU ĐÃI MIỄN PHÍ */}
        <section id="free" className="scroll-mt-24 bg-[#FFF7EC] px-5 py-14 sm:px-6 lg:py-18">
          <div className="mx-auto max-w-[1180px]">
            <SectionHeader title={content.hookSectionTitle} />
            <div className="mt-9 grid gap-6 lg:grid-cols-2">
              {hooks.map((hook) => {
                const Icon = hook.icon;
                return (
                  <div key={hook.step} className="relative flex overflow-hidden rounded-3xl bg-white shadow-[0_28px_70px_-44px_rgba(0,0,0,.4)]">
                    <div className="relative flex w-[110px] shrink-0 flex-col items-center justify-center gap-2.5 py-6 text-white sm:w-[130px]" style={{ background: VIVID[hook.theme] }}>
                      <Icon size={32} />
                      <span className="rounded-full bg-white/25 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider">Free</span>
                      <span className="absolute -right-3 -top-3 h-6 w-6 rounded-full bg-[#FFF7EC]" />
                      <span className="absolute -right-3 -bottom-3 h-6 w-6 rounded-full bg-[#FFF7EC]" />
                    </div>
                    <div className="flex flex-1 flex-col justify-center gap-3 border-l-2 border-dashed border-outline-variant/60 p-5 sm:p-6">
                      <span className="text-[11px] font-black uppercase tracking-[0.1em]" style={{ color: VIVID[hook.theme] }}>{hook.step}</span>
                      <h3 className="font-montserrat text-[18px] font-extrabold leading-snug text-navy-deep sm:text-[19px]">{hook.title}</h3>
                      <button
                        type="button"
                        onClick={() => scrollTo('english-club-form', hook.offer)}
                        className="inline-flex h-11 w-fit items-center justify-center gap-2 rounded-full bg-navy-deep px-5 text-[13px] font-extrabold text-white transition hover:bg-cta-orange"
                      >
                        {hook.cta}
                        <ArrowRight size={15} />
                      </button>
                    </div>
                  </div>
                );
              })}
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
                  icon={item.icon}
                  theme={item.theme}
                  title={item.title}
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
            {quickInfo.map(({ label, icon: Icon, theme }, index) => (
              <div key={index} className="flex flex-col items-center gap-2.5 rounded-2xl bg-white p-4 text-center shadow-sm">
                <IconBubble icon={Icon} theme={theme} size="sm" />
                <p className="text-[12px] font-extrabold leading-tight text-navy-deep sm:text-[13px]">{label}</p>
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
                const Icon = row.icon;
                const t = THEME[row.theme];
                return (
                  <article key={index} className="rounded-3xl p-6 shadow-sm transition hover:-translate-y-1" style={{ background: t.bg }}>
                    <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white" style={{ color: t.text }}>
                      <Icon size={30} />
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
            <SectionHeader title={content.formTitle} desc={content.formDesc} inverted />
            <div className="mt-8 grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
              <div className="hidden lg:block">
                <div className="relative overflow-hidden rounded-[36px] shadow-xl ring-4 ring-white/10">
                  <img src={BRAND_WORKSHOP_IMAGE} alt="Học viên METTA và giáo viên nước ngoài" className="aspect-[4/5] w-full object-cover" />
                </div>
                <div className="mt-5 flex flex-wrap gap-2.5">
                  <span className="rounded-full bg-white/10 px-3.5 py-2 text-[12px] font-extrabold text-white">{content.hook1Title}</span>
                  <span className="rounded-full bg-white/10 px-3.5 py-2 text-[12px] font-extrabold text-white">{content.hook2Title}</span>
                </div>
              </div>
              <div>
                <div className="mb-5 flex flex-wrap gap-2.5 lg:hidden">
                  <span className="rounded-full bg-white/10 px-3.5 py-2 text-[12px] font-extrabold text-white">{OFFERS.test}</span>
                  <span className="rounded-full bg-white/10 px-3.5 py-2 text-[12px] font-extrabold text-white">{OFFERS.trial}</span>
                </div>
                <EnglishClubLeadForm selectedOffer={selectedOffer} />
                <div className="mt-5 flex flex-wrap items-center justify-center gap-4 text-[13px] font-bold text-white/70 lg:justify-start">
                  <span className="inline-flex items-center gap-2"><MapPin size={16} className="text-cta-orange" /> {content.address}</span>
                  <a className="inline-flex items-center gap-2 text-white" href={`tel:${content.hotline.replace(/\s/g, '')}`}>
                    <Phone size={16} className="text-cta-orange" /> {content.hotline}
                  </a>
                </div>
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
