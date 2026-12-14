import { Check, Send } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, Chip, SectionTitle } from '@/components/ui/misc';
import { ITEM_BANK } from '@/data/lesson';
import { useDemo } from '@/store/demoStore';
import { useUI } from '@/store/ui';
import { useLocale } from '@/lib/useLocale';
import { nextSchoolDay } from '@/lib/time';
import { uid } from '@/lib/tab';
import type { Assignment } from '@/types';
import { useTeacher } from './TeacherLayout';
import { useTeacherClass } from './hooks';

export function AssignmentBuilder() {
  const { t, l } = useLocale();
  const nav = useNavigate();
  const teacher = useTeacher();
  const defaultClass = useTeacherClass();
  const today = useDemo((s) => s.today);
  const subjects = useDemo((s) => s.subjects);
  const classes = useDemo((s) => s.classes);
  const create = useDemo((s) => s.createAssignment);
  const toast = useUI((s) => s.toast);
  const [title, setTitle] = useState(t('teacher.defaultAssignTitle'));
  const [subjectId, setSubjectId] = useState('arabic');
  const [due, setDue] = useState(nextSchoolDay(today, 1));
  const [classId, setClassId] = useState(defaultClass.id);
  const [picked, setPicked] = useState<string[]>(['bank-1', 'bank-2', 'bank-4']);
  const myClasses = classes.filter((c) => teacher.classIds.includes(c.id));
  const items = ITEM_BANK.filter((i) => picked.includes(i.id));

  const submit = () => {
    if (!title.trim() || items.length === 0) {
      toast(t('teacher.needTitle'), 'warning');
      return;
    }
    const a: Assignment = {
      id: uid('as'), tenantId: teacher.tenantId, classId, teacherId: teacher.id, subjectId, title: { ar: title, en: title },
      dueDate: due, createdAt: today, items: items.map((it, i) => ({ id: `i${i + 1}`, kind: it.kind, prompt: it.prompt, art: it.art, options: it.options, answer: it.answer })),
    };
    create(a);
    toast(t('teacher.created'));
    nav('/teacher/gradebook');
  };

  return (
    <div>
      <SectionTitle title={t('teacher.builderTitle')} subtitle={t('teacher.builderSub')} action={<Button icon={<Send size={16} className="flip-rtl" />} onClick={submit}>{t('teacher.create')}</Button>} />
      <div className="grid gap-5 xl:grid-cols-[1.3fr_1fr]">
        <div className="space-y-5">
          <Card className="grid gap-4 p-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label" htmlFor="a-title">{t('teacher.assignTitle')}</label>
              <input id="a-title" className="input" value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div>
              <label className="label">{t('teacher.subject')}</label>
              <select className="input" value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
                {subjects.filter((s) => s.id !== 'sport').map((s) => <option key={s.id} value={s.id}>{s.emoji} {l(s.name)}</option>)}
              </select>
            </div>
            <div>
              <label className="label">{t('teacher.dueDate')}</label>
              <input type="date" className="input font-en" value={due} min={today} onChange={(e) => setDue(e.target.value)} />
            </div>
            <div className="sm:col-span-2">
              <label className="label">{t('teacher.assignTo')}</label>
              <div className="flex flex-wrap gap-2">
                {myClasses.map((c) => (
                  <button key={c.id} type="button" onClick={() => setClassId(c.id)} className={`rounded-full border-2 px-4 py-2 text-sm font-bold transition ${classId === c.id ? 'border-gold-500 bg-gold-100 text-gold-700' : 'border-line hover:border-gold-500'}`}>{l(c.name)}</button>
                ))}
              </div>
            </div>
          </Card>
          <Card>
            <CardHeader title={t('teacher.pickItems')} action={<Chip tone="gold">{t('teacher.selected', { n: picked.length })}</Chip>} />
            <div className="grid gap-3 p-5 sm:grid-cols-2">
              {ITEM_BANK.map((it) => {
                const on = picked.includes(it.id);
                const subj = subjects.find((s) => s.id === it.subjectId);
                return (
                  <button key={it.id} type="button" onClick={() => setPicked(on ? picked.filter((x) => x !== it.id) : [...picked, it.id])} className={`flex items-start gap-3 rounded-xl border-2 p-3 text-start transition ${on ? 'border-gold-500 bg-gold-50' : 'border-line hover:border-gold-300'}`}>
                    <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 ${on ? 'border-gold-500 bg-gold-500 text-navy-900' : 'border-line'}`}>{on && <Check size={13} strokeWidth={3} />}</span>
                    <span className="min-w-0">
                      <span className="block text-sm font-bold text-navy-800">{l(it.prompt)}</span>
                      <span className="mt-1 block text-lg" dir="ltr">{it.kind === 'draw' ? '✏️' : it.art ?? it.options?.join(' ')}</span>
                      <span className="text-[11px] font-semibold text-ink-mute">{subj?.emoji} {subj ? l(subj.name) : ''} · {it.kind}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </Card>
        </div>
        <Card className="h-fit overflow-hidden">
          <CardHeader title={t('teacher.preview')} />
          <div className="m-5 rounded-[28px] bg-navy-900 p-2.5">
            <div className="kid-font space-y-3 rounded-[22px] bg-[#FFF9EE] p-4">
              <div className="text-xl font-black text-navy-800">📝 {title}</div>
              {items.map((it, n) => (
                <div key={it.id} className="rounded-2xl bg-white p-3 shadow-kid">
                  <div className="mb-2 flex items-center gap-2 font-black text-navy-800">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gold-500 font-en text-sm">{n + 1}</span>
                    {l(it.prompt)}
                  </div>
                  {it.art && <div className="mb-2 text-center text-2xl" dir="ltr">{it.art}</div>}
                  {it.options ? (
                    <div className="grid grid-cols-3 gap-2">{it.options.map((o) => <span key={o} className="flex h-12 items-center justify-center rounded-xl bg-bg font-en text-2xl font-black">{o}</span>)}</div>
                  ) : (
                    <div className="flex h-16 items-center justify-center rounded-xl border-2 border-dashed border-line text-2xl">✏️</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
