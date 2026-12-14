import { ThumbsUp, TriangleAlert } from 'lucide-react';
import { useMemo, useState } from 'react';
import { KidAvatar } from '@/components/ui/Avatar';
import { Card, CardHeader, Chip, SectionTitle } from '@/components/ui/misc';
import { useDemo } from '@/store/demoStore';
import { useUI } from '@/store/ui';
import { useLocale } from '@/lib/useLocale';
import { tBoth } from '@/lib/i18nBoth';
import { useTeacher } from './TeacherLayout';
import { useTeacherClass } from './hooks';

export function Behavior() {
  const { t, l, fmt } = useLocale();
  const teacher = useTeacher();
  const cls = useTeacherClass();
  const students = useDemo((s) => s.students);
  const notes = useDemo((s) => s.behaviorNotes);
  const add = useDemo((s) => s.addBehaviorNote);
  const toast = useUI((s) => s.toast);
  const list = useMemo(() => students.filter((s) => s.classId === cls.id), [students, cls.id]);
  const [sel, setSel] = useState(list[0]?.id);
  const selected = list.find((s) => s.id === sel);
  const recent = notes.filter((n) => list.some((s) => s.id === n.studentId)).slice(0, 12);

  const addNote = (kind: 'positive' | 'attention', key: string) => {
    if (!selected) return;
    add({ studentId: selected.id, teacherId: teacher.id, kind, text: tBoth(`teacher.${key}`) });
    toast(t('teacher.noteAdded'));
  };

  return (
    <div>
      <SectionTitle title={t('teacher.behaviorTitle')} subtitle={t('teacher.behaviorSub')} />
      <div className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
        <Card className="p-5">
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-6">
            {list.map((s) => (
              <button key={s.id} type="button" onClick={() => setSel(s.id)} className={`flex flex-col items-center gap-1 rounded-2xl border-2 p-2 transition ${sel === s.id ? 'border-gold-500 bg-gold-50' : 'border-transparent hover:bg-bg'}`}>
                <KidAvatar spec={s.avatar} size={44} />
                <span className="line-clamp-1 text-xs font-bold text-navy-800">{l(s.name).split(' ')[0]}</span>
              </button>
            ))}
          </div>
          {selected && (
            <div className="mt-5 grid gap-4 border-t border-line pt-5 md:grid-cols-2">
              <div>
                <div className="mb-2 flex items-center gap-2 text-sm font-extrabold text-success"><ThumbsUp size={16} /> {t('teacher.positive')} — {l(selected.name).split(' ')[0]}</div>
                <div className="flex flex-wrap gap-2">
                  {['pos1', 'pos2', 'pos3', 'pos4'].map((k) => (
                    <button key={k} type="button" onClick={() => addNote('positive', k)} className="rounded-full bg-success-soft px-3 py-2 text-sm font-bold text-success transition hover:brightness-95">+⭐ {t(`teacher.${k}`)}</button>
                  ))}
                </div>
              </div>
              <div>
                <div className="mb-2 flex items-center gap-2 text-sm font-extrabold text-[#9A6A00]"><TriangleAlert size={16} /> {t('teacher.attention')}</div>
                <div className="flex flex-wrap gap-2">
                  {['att1', 'att2', 'att3'].map((k) => (
                    <button key={k} type="button" onClick={() => addNote('attention', k)} className="rounded-full bg-warning-soft px-3 py-2 text-sm font-bold text-[#9A6A00] transition hover:brightness-95">{t(`teacher.${k}`)}</button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </Card>
        <Card>
          <CardHeader title={t('teacher.recentNotes')} />
          <ul className="divide-y divide-line">
            {recent.map((n) => {
              const s = students.find((x) => x.id === n.studentId)!;
              return (
                <li key={n.id} className="flex items-center gap-3 px-5 py-3">
                  <KidAvatar spec={s.avatar} size={34} />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-bold text-navy-800">{l(s.name)}</div>
                    <div className="truncate text-xs text-ink-soft">{l(n.text)}</div>
                  </div>
                  <div className="text-end">
                    <Chip tone={n.kind === 'positive' ? 'success' : 'warning'}>{n.kind === 'positive' ? '👍' : '⚠️'}</Chip>
                    <div className="mt-0.5 text-[10px] text-ink-mute">{fmt.date(n.at)}</div>
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>
      </div>
    </div>
  );
}
