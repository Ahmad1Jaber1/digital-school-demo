import { Send } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { InitialsAvatar, KidAvatar } from '@/components/ui/Avatar';
import { Card, EmptyState, SectionTitle } from '@/components/ui/misc';
import { useDemo } from '@/store/demoStore';
import { useUI } from '@/store/ui';
import { useLocale } from '@/lib/useLocale';
import { useTeacher } from './TeacherLayout';

export function TeacherMessages() {
  const { t, l, fmt } = useLocale();
  const teacher = useTeacher();
  const [params, setParams] = useSearchParams();
  const threads = useDemo((s) => s.threads);
  const messages = useDemo((s) => s.messages);
  const students = useDemo((s) => s.students);
  const guardians = useDemo((s) => s.guardians);
  const send = useDemo((s) => s.sendMessage);
  const toast = useUI((s) => s.toast);
  const mine = useMemo(() => {
    const list = threads.filter((th) => th.teacherId === teacher.id);
    const last = (id: string) => messages.filter((m) => m.threadId === id).at(-1)?.at ?? '';
    return list.sort((a, b) => last(b.id).localeCompare(last(a.id)));
  }, [threads, messages, teacher.id]);
  const activeId = params.get('thread') ?? mine[0]?.id;
  const active = mine.find((th) => th.id === activeId);
  const msgs = messages.filter((m) => m.threadId === activeId);
  const [text, setText] = useState('');
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight });
  }, [msgs.length, activeId]);

  const st = active ? students.find((s) => s.id === active.studentId) : undefined;
  const g = active ? guardians.find((x) => x.id === active.guardianId) : undefined;
  const first = st ? l(st.name).split(' ')[0] : '';
  const tpls = [st?.gender === 'm' ? 'tplGreatM' : 'tplGreatF', 'tplHomework', 'tplMeet', 'tplFruit'].map((k) => t(`teacher.${k}`, { name: first }));
  const doSend = (body: string) => {
    if (!active || !body.trim()) return;
    send(active.id, 'teacher', body);
    setText('');
    toast(t('teacher.sent'));
  };

  return (
    <div>
      <SectionTitle title={t('teacher.messagesTitle')} subtitle={t('teacher.messagesSub')} />
      <Card className="grid h-[calc(100vh-230px)] min-h-[460px] overflow-hidden md:grid-cols-[300px_1fr]">
        <ul className="scrollbar-thin overflow-y-auto border-e border-line">
          {mine.map((th) => {
            const s = students.find((x) => x.id === th.studentId)!;
            const gg = guardians.find((x) => x.id === th.guardianId);
            const last = messages.filter((m) => m.threadId === th.id).at(-1);
            return (
              <li key={th.id}>
                <button type="button" onClick={() => setParams({ thread: th.id })} className={`flex w-full items-center gap-3 border-b border-line/60 px-4 py-3 text-start transition ${th.id === activeId ? 'bg-gold-50' : 'hover:bg-bg'}`}>
                  <KidAvatar spec={s.avatar} size={40} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-bold text-navy-800">{gg ? l(gg.name) : ''}</div>
                    <div className="truncate text-xs text-ink-mute">{t('teacher.parentOf', { name: l(s.name) })}</div>
                    {last && <div className="truncate text-xs text-ink-soft">{last.text}</div>}
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
        {active && st ? (
          <div className="flex min-h-0 flex-col">
            <div className="flex items-center gap-3 border-b border-line px-5 py-3">
              <InitialsAvatar text={g ? l(g.name).charAt(0) : '?'} color="#1E8FA5" size={36} />
              <div>
                <div className="font-bold text-navy-800">{g ? l(g.name) : ''}</div>
                <div className="text-xs text-ink-mute">{t('teacher.parentOf', { name: l(st.name) })}</div>
              </div>
            </div>
            <div ref={scroller} className="scrollbar-thin flex-1 space-y-2 overflow-y-auto bg-bg px-5 py-4">
              {msgs.map((m) => (
                <div key={m.id} className={`flex ${m.from === 'teacher' ? 'justify-start' : 'justify-end'}`}>
                  <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm ${m.from === 'teacher' ? 'rounded-es-md bg-gold-500 text-navy-900' : 'rounded-ee-md bg-white text-navy-800 shadow-card'}`}>
                    {m.text}
                    <div className="mt-1 text-[10px] opacity-60">{fmt.date(m.at)} {fmt.time(m.at)}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-line p-3">
              <div className="mb-2 flex flex-wrap gap-1.5">
                {tpls.map((tp) => (
                  <button key={tp} type="button" onClick={() => doSend(tp)} className="rounded-full border border-line px-3 py-1 text-xs font-bold text-ink-soft transition hover:border-gold-500 hover:text-gold-700">{tp}</button>
                ))}
              </div>
              <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); doSend(text); }}>
                <input className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder={t('teacher.typeMessage')} />
                <button type="submit" className="btn h-11 w-11 shrink-0 bg-gold-500 text-navy-900" aria-label={t('common.send')}><Send size={18} className="flip-rtl" /></button>
              </form>
            </div>
          </div>
        ) : (
          <EmptyState emoji="💬" title={t('teacher.noThread')} />
        )}
      </Card>
    </div>
  );
}
