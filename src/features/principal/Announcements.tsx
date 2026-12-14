import { Megaphone, Send } from 'lucide-react';
import { useState } from 'react';
import type { AnnouncementScope, L10n } from '@/types';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, Chip, SectionTitle } from '@/components/ui/misc';
import { SchoolBadge } from '@/components/brand/SchoolBadge';
import { useDemo } from '@/store/demoStore';
import { useUI } from '@/store/ui';
import { useLocale } from '@/lib/useLocale';

const TEMPLATES: { key: string; title: L10n; body: L10n }[] = [
  { key: 'trip', title: { ar: 'رحلة إلى حديقة الحيوان 🦁', en: 'Zoo trip 🦁' }, body: { ar: 'رحلة تعليمية يوم الخميس القادم. يرجى إرسال قبعة وزجاجة ماء مع الطفل.', en: 'Educational trip next Thursday. Please send a hat and a water bottle with your child.' } },
  { key: 'meeting', title: { ar: 'اجتماع أولياء الأمور', en: 'Parents meeting' }, body: { ar: 'يسعدنا لقاؤكم يوم الأحد الساعة 12:30 في قاعة المدرسة لمناقشة تقدّم الأطفال.', en: 'We look forward to meeting you on Sunday at 12:30 in the school hall to discuss progress.' } },
  { key: 'holiday', title: { ar: 'عطلة رسمية', en: 'Public holiday' }, body: { ar: 'تعطّل المدرسة يوم الأحد بمناسبة العطلة الرسمية، ويستأنف الدوام يوم الاثنين.', en: 'School is closed on Sunday for the public holiday; classes resume on Monday.' } },
  { key: 'fruit', title: { ar: 'يوم الفاكهة 🍓', en: 'Fruit day 🍓' }, body: { ar: 'غدًا يوم الفاكهة! يُرجى إرسال حبة فاكهة مع طفلك لنشاط الصف.', en: 'Tomorrow is fruit day! Please send one piece of fruit for the class activity.' } },
];

export function Announcements() {
  const { t, l, lang, fmt } = useLocale();
  const grades = useDemo((s) => s.grades);
  const classes = useDemo((s) => s.classes);
  const students = useDemo((s) => s.students);
  const announcements = useDemo((s) => s.announcements);
  const tenant = useDemo((s) => s.tenant);
  const post = useDemo((s) => s.postAnnouncement);
  const toast = useUI((s) => s.toast);

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [tpl, setTpl] = useState<(typeof TEMPLATES)[number] | null>(null);
  const [scopeKind, setScopeKind] = useState<AnnouncementScope['kind']>('school');
  const [gradeId, setGradeId] = useState(grades[0]?.id ?? '');
  const [classId, setClassId] = useState('c-kg2a');

  const scope: AnnouncementScope = scopeKind === 'school' ? { kind: 'school' } : scopeKind === 'grade' ? { kind: 'grade', gradeId } : { kind: 'class', classId };
  const reach = students.filter((s) => scope.kind === 'school' || (scope.kind === 'class' ? s.classId === scope.classId : classes.find((c) => c.id === s.classId)?.gradeId === scope.gradeId)).length;
  const scopeLabel = (sc: AnnouncementScope) =>
    sc.kind === 'school' ? t('principal.scopeSchool') : sc.kind === 'grade' ? l(grades.find((g) => g.id === sc.gradeId)?.name) : classes.find((c) => c.id === sc.classId)?.code ?? '';

  const applyTemplate = (x: (typeof TEMPLATES)[number]) => {
    setTpl(x);
    setTitle(x.title[lang]);
    setBody(x.body[lang]);
  };

  const submit = () => {
    if (!title.trim() || !body.trim()) {
      toast(t('principal.annMissing'), 'warning');
      return;
    }
    // Templates are stored bilingually; free text is shown as typed in both languages.
    const untouched = tpl && tpl.title[lang] === title && tpl.body[lang] === body;
    const T: L10n = untouched ? tpl.title : { ar: title.trim(), en: title.trim() };
    const B: L10n = untouched ? tpl.body : { ar: body.trim(), en: body.trim() };
    post({ title: T, body: B, scope });
    toast(t('principal.annSent', { n: reach }));
    setTitle('');
    setBody('');
    setTpl(null);
  };

  return (
    <div>
      <SectionTitle title={t('principal.annTitle')} subtitle={t('principal.annSub')} />
      <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
        <Card>
          <CardHeader title={t('principal.annCompose')} icon={<Megaphone size={18} />} />
          <div className="space-y-4 p-5">
            <div className="flex flex-wrap gap-2">
              {TEMPLATES.map((x) => (
                <button key={x.key} type="button" onClick={() => applyTemplate(x)} className={`chip ring-1 ${tpl?.key === x.key ? 'bg-gold-100 text-gold-700 ring-gold-500' : 'bg-white text-ink-soft ring-line hover:ring-gold-500'}`}>
                  {l(x.title)}
                </button>
              ))}
            </div>
            <label className="block">
              <span className="label">{t('principal.annField')}</span>
              <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} />
            </label>
            <label className="block">
              <span className="label">{t('principal.annBody')}</span>
              <textarea className="input min-h-[110px]" value={body} onChange={(e) => setBody(e.target.value)} maxLength={400} />
            </label>
            <div>
              <span className="label">{t('principal.annAudience')}</span>
              <div className="flex flex-wrap items-center gap-2">
                {(['school', 'grade', 'class'] as const).map((k) => (
                  <button key={k} type="button" onClick={() => setScopeKind(k)} className={`btn h-9 px-4 text-sm ${scopeKind === k ? 'bg-navy-800 text-white' : 'border border-line bg-white text-navy-800'}`}>
                    {t(`principal.scope_${k}`)}
                  </button>
                ))}
                {scopeKind === 'grade' && (
                  <select className="input h-9 w-36" value={gradeId} onChange={(e) => setGradeId(e.target.value)}>
                    {grades.map((g) => <option key={g.id} value={g.id}>{l(g.name)}</option>)}
                  </select>
                )}
                {scopeKind === 'class' && (
                  <select className="input h-9 w-36" value={classId} onChange={(e) => setClassId(e.target.value)}>
                    {classes.map((c) => <option key={c.id} value={c.id}>{c.code}</option>)}
                  </select>
                )}
              </div>
              <p className="mt-2 text-xs text-ink-mute">{t('principal.annReach', { n: reach })}</p>
            </div>
            <Button size="lg" icon={<Send size={16} className="flip-rtl" />} onClick={submit}>{t('principal.annPublish')}</Button>
          </div>
        </Card>

        <div className="space-y-5">
          <Card className="overflow-hidden">
            <CardHeader title={t('principal.annPreview')} subtitle={t('principal.annPreviewSub')} />
            <div className="m-5 rounded-[28px] bg-navy-900 p-4">
              <div className="rounded-2xl bg-white/95 p-3 shadow-lg">
                <div className="flex items-center gap-2 text-[11px] font-bold text-ink-mute">
                  <SchoolBadge size={20} /> {l(tenant.name)} · {t('principal.now')}
                </div>
                <div className="mt-1.5 text-sm font-extrabold text-navy-800">📢 {title || t('principal.annField')}</div>
                <div className="line-clamp-3 text-xs text-ink-soft">{body || '…'}</div>
              </div>
            </div>
          </Card>
          <Card>
            <CardHeader title={t('principal.annHistory')} />
            <ul className="space-y-3 p-5">
              {announcements.map((a) => (
                <li key={a.id} className="rounded-xl bg-bg p-3">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-sm font-extrabold text-navy-800">{l(a.title)}</span>
                    <Chip tone="info">{scopeLabel(a.scope)}</Chip>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-ink-soft">{l(a.body)}</p>
                  <p className="mt-1 text-[11px] text-ink-mute">{l(a.author)} · {fmt.date(a.at)} {fmt.time(a.at)}</p>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
