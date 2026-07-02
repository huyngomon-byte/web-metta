import { ExternalLink, Save } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  DEFAULT_ENGLISH_CLUB_CONTENT,
  englishClubContentService,
  type EnglishClubAgeCard,
  type EnglishClubContent,
  type EnglishClubWhyClubColumn,
} from '@/services/englishClubContentService';

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-xs font-bold uppercase tracking-wide text-slate-500">{label}</span>
      {children}
    </label>
  );
}

function linesToArray(value: string): string[] {
  return value.split('\n').map((line) => line.trim()).filter(Boolean);
}

function commaToArray(value: string): string[] {
  return value.split(',').map((item) => item.trim()).filter(Boolean);
}

export default function EnglishClubCmsPage() {
  const [content, setContent] = useState<EnglishClubContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    englishClubContentService.getForAdmin()
      .then((data) => { if (!cancelled) setContent(data); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  if (loading || !content) return <p className="p-8 text-slate-500">Đang tải...</p>;

  function update(patch: Partial<EnglishClubContent>) {
    setContent((current) => (current ? { ...current, ...patch } : current));
  }

  function updateArrayItem(key: 'heroBadges' | 'problems' | 'quickInfo' | 'classActivities' | 'homeActivities', index: number, value: string) {
    const list = [...content![key]];
    list[index] = value;
    update({ [key]: list } as Partial<EnglishClubContent>);
  }

  function updateWhyClub(index: number, patch: Partial<EnglishClubWhyClubColumn>) {
    const list = content!.whyClub.map((item, i) => (i === index ? { ...item, ...patch } : item));
    update({ whyClub: list });
  }

  function updateAgeCard(index: number, patch: Partial<EnglishClubAgeCard>) {
    const list = content!.ageCards.map((item, i) => (i === index ? { ...item, ...patch } : item));
    update({ ageCards: list });
  }

  function resetToDefaults() {
    if (!window.confirm('Khôi phục toàn bộ nội dung mặc định? Thay đổi chưa lưu sẽ mất.')) return;
    setContent({ ...DEFAULT_ENGLISH_CLUB_CONTENT });
  }

  async function save() {
    setSaving(true);
    setError('');
    try {
      await englishClubContentService.save(content!);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không lưu được.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-950">Landing page: Global Citizen Club</h1>
          <p className="mt-1 text-slate-500">Chỉnh nội dung trang /p/clb-tieng-anh. Màu sắc, icon và bố cục cố định trong code.</p>
        </div>
        <a
          href="/p/clb-tieng-anh"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <ExternalLink size={15} /> Xem trang
        </a>
      </div>

      <Card>
        <CardHeader><CardTitle>Hero</CardTitle></CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="grid gap-3 md:grid-cols-2">
            <Field label="Nhãn nhỏ (kicker)"><Input value={content.heroKicker} onChange={(e) => update({ heroKicker: e.target.value })} /></Field>
            <Field label="Tiêu đề chính"><Input value={content.heroTitle} onChange={(e) => update({ heroTitle: e.target.value })} /></Field>
          </div>
          <Field label="Tiêu đề phụ (màu cam)"><Input value={content.heroSubtitle} onChange={(e) => update({ heroSubtitle: e.target.value })} /></Field>
          <Field label="Mô tả ngắn"><Textarea value={content.heroDesc} onChange={(e) => update({ heroDesc: e.target.value })} className="min-h-20" /></Field>
          <div className="grid gap-3 md:grid-cols-2">
            <Field label="Nút CTA chính"><Input value={content.heroCtaPrimary} onChange={(e) => update({ heroCtaPrimary: e.target.value })} /></Field>
            <Field label="Nút CTA phụ"><Input value={content.heroCtaSecondary} onChange={(e) => update({ heroCtaSecondary: e.target.value })} /></Field>
          </div>
          <Field label="3 badge dưới nút (thời lượng · giáo viên · showcase)">
            <div className="grid gap-2 md:grid-cols-3">
              {content.heroBadges.map((badge, index) => (
                <Input key={index} value={badge} onChange={(e) => updateArrayItem('heroBadges', index, e.target.value)} />
              ))}
            </div>
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>2 quyền lợi miễn phí</CardTitle></CardHeader>
        <CardContent className="flex flex-col gap-4">
          <Field label="Tiêu đề section"><Input value={content.hookSectionTitle} onChange={(e) => update({ hookSectionTitle: e.target.value })} /></Field>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200 p-3">
              <Field label="Quyền lợi 1 — tiêu đề"><Textarea value={content.hook1Title} onChange={(e) => update({ hook1Title: e.target.value })} className="min-h-16" /></Field>
              <div className="mt-2"><Field label="Quyền lợi 1 — nút"><Input value={content.hook1Cta} onChange={(e) => update({ hook1Cta: e.target.value })} /></Field></div>
            </div>
            <div className="rounded-xl border border-slate-200 p-3">
              <Field label="Quyền lợi 2 — tiêu đề"><Textarea value={content.hook2Title} onChange={(e) => update({ hook2Title: e.target.value })} className="min-h-16" /></Field>
              <div className="mt-2"><Field label="Quyền lợi 2 — nút"><Input value={content.hook2Cta} onChange={(e) => update({ hook2Cta: e.target.value })} /></Field></div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Vấn đề của ba mẹ (4 ô)</CardTitle></CardHeader>
        <CardContent className="flex flex-col gap-4">
          <Field label="Tiêu đề section"><Input value={content.problemsSectionTitle} onChange={(e) => update({ problemsSectionTitle: e.target.value })} /></Field>
          <div className="grid gap-2 md:grid-cols-2">
            {content.problems.map((item, index) => (
              <Input key={index} value={item} onChange={(e) => updateArrayItem('problems', index, e.target.value)} placeholder={`Ô ${index + 1}`} />
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Tại sao nên chọn Global Citizen Club (4 cột)</CardTitle></CardHeader>
        <CardContent className="flex flex-col gap-4">
          <Field label="Tiêu đề section"><Input value={content.whyClubSectionTitle} onChange={(e) => update({ whyClubSectionTitle: e.target.value })} /></Field>
          <div className="grid gap-4 md:grid-cols-2">
            {content.whyClub.map((col, index) => (
              <div key={index} className="rounded-xl border border-slate-200 p-3">
                <Field label={`Cột ${index + 1} — tiêu đề`}>
                  <Input value={col.title} onChange={(e) => updateWhyClub(index, { title: e.target.value })} />
                </Field>
                <div className="mt-2">
                  <Field label="Gạch đầu dòng (mỗi dòng 1 ý)">
                    <Textarea
                      value={col.points.join('\n')}
                      onChange={(e) => updateWhyClub(index, { points: linesToArray(e.target.value) })}
                      className="min-h-20"
                    />
                  </Field>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Bảng thông tin nhanh (5 badge)</CardTitle></CardHeader>
        <CardContent className="grid gap-2 md:grid-cols-3">
          {content.quickInfo.map((item, index) => (
            <Input key={index} value={item} onChange={(e) => updateArrayItem('quickInfo', index, e.target.value)} placeholder={`Badge ${index + 1}`} />
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Dành cho ai (3 độ tuổi)</CardTitle></CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="grid gap-3 md:grid-cols-2">
            <Field label="Tiêu đề section"><Input value={content.agesSectionTitle} onChange={(e) => update({ agesSectionTitle: e.target.value })} /></Field>
            <Field label="Mô tả ngắn"><Input value={content.agesSectionDesc} onChange={(e) => update({ agesSectionDesc: e.target.value })} /></Field>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {content.ageCards.map((card, index) => (
              <div key={index} className="rounded-xl border border-slate-200 p-3">
                <Field label="Tên (Kid / Junior / Senior)"><Input value={card.level} onChange={(e) => updateAgeCard(index, { level: e.target.value })} /></Field>
                <div className="mt-2"><Field label="Khối lớp"><Input value={card.grade} onChange={(e) => updateAgeCard(index, { grade: e.target.value })} /></Field></div>
                <div className="mt-2"><Field label="Mô tả ngắn"><Input value={card.blurb} onChange={(e) => updateAgeCard(index, { blurb: e.target.value })} /></Field></div>
                <div className="mt-2">
                  <Field label="Chương trình (cách nhau bởi dấu phẩy)">
                    <Input value={card.tracks.join(', ')} onChange={(e) => updateAgeCard(index, { tracks: commaToArray(e.target.value) })} />
                  </Field>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Hoạt động tại lớp (6 bong bóng)</CardTitle></CardHeader>
        <CardContent className="flex flex-col gap-3">
          <div className="grid gap-3 md:grid-cols-3">
            <Field label="Tiêu đề section"><Input value={content.classActivitiesTitle} onChange={(e) => update({ classActivitiesTitle: e.target.value })} /></Field>
            <Field label="Mô tả ngắn"><Input value={content.classActivitiesDesc} onChange={(e) => update({ classActivitiesDesc: e.target.value })} /></Field>
            <Field label="Chữ giữa vòng tròn"><Input value={content.classActivitiesCenter} onChange={(e) => update({ classActivitiesCenter: e.target.value })} /></Field>
          </div>
          <div className="grid gap-2 md:grid-cols-3">
            {content.classActivities.map((item, index) => (
              <Input key={index} value={item} onChange={(e) => updateArrayItem('classActivities', index, e.target.value)} placeholder={`Bong bóng ${index + 1}`} />
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Hoạt động tại nhà (6 bong bóng)</CardTitle></CardHeader>
        <CardContent className="flex flex-col gap-3">
          <div className="grid gap-3 md:grid-cols-3">
            <Field label="Tiêu đề section"><Input value={content.homeActivitiesTitle} onChange={(e) => update({ homeActivitiesTitle: e.target.value })} /></Field>
            <Field label="Mô tả ngắn"><Input value={content.homeActivitiesDesc} onChange={(e) => update({ homeActivitiesDesc: e.target.value })} /></Field>
            <Field label="Chữ giữa vòng tròn"><Input value={content.homeActivitiesCenter} onChange={(e) => update({ homeActivitiesCenter: e.target.value })} /></Field>
          </div>
          <div className="grid gap-2 md:grid-cols-3">
            {content.homeActivities.map((item, index) => (
              <Input key={index} value={item} onChange={(e) => updateArrayItem('homeActivities', index, e.target.value)} placeholder={`Bong bóng ${index + 1}`} />
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Form đăng ký & liên hệ</CardTitle></CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-2">
          <Field label="Tiêu đề form"><Input value={content.formTitle} onChange={(e) => update({ formTitle: e.target.value })} /></Field>
          <Field label="Mô tả ngắn"><Input value={content.formDesc} onChange={(e) => update({ formDesc: e.target.value })} /></Field>
          <Field label="Hotline"><Input value={content.hotline} onChange={(e) => update({ hotline: e.target.value })} /></Field>
          <Field label="Địa chỉ hiển thị"><Input value={content.address} onChange={(e) => update({ address: e.target.value })} /></Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Footer</CardTitle></CardHeader>
        <CardContent>
          <Field label="Câu slogan"><Input value={content.footerTagline} onChange={(e) => update({ footerTagline: e.target.value })} /></Field>
        </CardContent>
      </Card>

      <div className="sticky bottom-4 z-10 flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-lg">
        <Button className="w-fit" onClick={save} disabled={saving}>
          <Save size={15} /> {saving ? 'Đang lưu...' : 'Lưu nội dung'}
        </Button>
        <Button variant="outline" className="w-fit" onClick={resetToDefaults}>Khôi phục mặc định</Button>
        {saved && <span className="text-sm font-semibold text-green-600">Đã lưu. Trang public sẽ cập nhật ngay.</span>}
        {error && <span className="text-sm font-semibold text-red-600">{error}</span>}
      </div>
    </div>
  );
}
