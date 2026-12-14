import { ChevronLeft, ChevronRight, Globe, LogOut, Send, ShieldCheck } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { InitialsAvatar, KidAvatar } from '@/components/ui/Avatar';
import { EmptyState } from '@/components/ui/misc';
import { Button } from '@/components/ui/Button';
import { useDemo } from '@/store/demoStore';
import { useLocale } from '@/lib/useLocale';
import { useGuardian } from './ParentLayout';
import { useChild } from './hooks';
import { PageTitle } from './ParentPages';
import { PREF_KINDS, usePrefs } from './prefs';

export function ParentMessages() {
  const { t, l, fmt, isRTL } = useLocale();
  const guardian = useGuardian();
  const child = useChild();
  const [params, setParams] = useSearchParams();
  const allThreads = useDemo((s) => s.threads);
  const threads = useMemo(() => allThreads.filter((x) => x.guardianId === guardian.id), [allThreads, guardian.id]);
  const messages = useDemo((s) => s.messages);
  const teachers = useDemo((s) => s.teachers);
  const classes = useDemo((s) => s.classes);
  const ensureThread = useDemo((s) => s.ensureThread);
  const send = useDemo((s) => s.sendMessage);
  const [text, setText] = useState('');
  const endRef = useRef<HTMLDivElement>(null);
  const active = threads.find((x) => x.id === params.get('thread')) ?? (threads.length === 1 ? threads[0] : null);
  const list = active ? messages.filter((m) => m.threadId === active.id).sort((a, b) => a.at.localeCompare(b.at)) : [];

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [list.length, active?.id]);

  const homeroom = classes.find((c) => c.id === child.classId)?.homeroomTeacherId;
  const Back = isRTL ? ChevronRight : ChevronLeft;

  if (!active) {
    return (
      <div>
        <PageTitle title={t('nav.messages')} sub={t('parent.messagesSub')} />
        <div className="space-y-2.5">
          {threads.map((th) => {
            const tc = teachers.find((x) => x.id === th.teacherId);
            const last = messages.filter((m) => m.threadId === th.id).sort((a, b) => b.at.localeCompare(a.at))[0];
            return (
              <button key={th.id} type="button" onClick={() => setParams({ thread: th.id })} className="flex w-full items-center gap-3 rounded-2xl bg-white p-3.5 text-start shadow-card">
                {tc && <InitialsAvatar text={l(tc.initials)} color={tc.color} size={42} />}
                <span className="min-w-0 flex-1">
                  <span className="block font-extrabold text-navy-800">{tc ? l(tc.name) : ''}</span>
                  <span className="block truncate text-xs text-ink-mute">{last?.text ?? '—'}</span>
                </span>
              </button>
            );
          })}
          {threads.length === 0 && (
            <EmptyState
              emoji="💬"
              title={t('parent.noThreads')}
              action={homeroom ? <Button onClick={() => setParams({ thread: ensureThread(homeroom, child.id) })}>{t('parent.startChat')}</Button> : undefined}
            />
          )}
        </div>
      </div>
    );
  }

  const tc = teachers.find((x) => x.id === active.teacherId);
  const submit = (msg: string) => {
    if (!msg.trim()) return;
    send(active.id, 'parent', msg);
    setText('');
  };

  return (
    <div className="-mx-4 -my-4 flex h-[calc(100%+2rem)] flex-col">
      <div className="flex items-center gap-2.5 border-b border-line bg-white px-3 py-2.5">
        {threads.length > 1 && <button type="button" onClick={() => setParams({})} className="rounded-full p-1 text-ink-soft" aria-label={t('common.back')}><Back size={20} /></button>}
        {tc && <InitialsAvatar text={l(tc.initials)} color={tc.color} size={36} />}
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-extrabold text-navy-800">{tc ? l(tc.name) : ''}</div>
          <div className="flex items-center gap-1 text-[11px] text-ink-mute"><KidAvatar spec={child.avatar} size={14} /> {l(child.name)}</div>
        </div>
      </div>
      <div className="scrollbar-thin min-h-0 flex-1 space-y-2 overflow-y-auto bg-bg px-3 py-3">
        {list.map((m) => (
          <div key={m.id} className={`flex ${m.from === 'parent' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-sm ${m.from === 'parent' ? 'rounded-ee-md bg-gold-500 text-navy-900' : 'rounded-es-md bg-white text-navy-800 shadow-card'}`}>
              {m.text}
              <div className="mt-0.5 text-[10px] opacity-60" dir="ltr">{fmt.time(m.at)}</div>
            </div>
          </div>
        ))}
        <div ref={endRef} />
      </div>
      <div className="border-t border-line bg-white px-3 pb-3 pt-2">
        <div className="scrollbar-thin mb-2 flex gap-1.5 overflow-x-auto">
          {[t('parent.qr1'), t('parent.qr2'), t('parent.qr3')].map((q) => (
            <button key={q} type="button" onClick={() => submit(q)} className="chip shrink-0 bg-bg text-xs text-navy-800 hover:bg-gold-100">{q}</button>
          ))}
        </div>
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); submit(text); }}>
          <input className="input h-11 flex-1 rounded-full" value={text} onChange={(e) => setText(e.target.value)} placeholder={t('parent.typeMessage')} />
          <button type="submit" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gold-500 text-navy-900" aria-label={t('common.send')}><Send size={18} className="flip-rtl" /></button>
        </form>
      </div>
    </div>
  );
}

export function ParentSettings() {
  const { t, l, fmt, lang, toggleLang } = useLocale();
  const nav = useNavigate();
  const guardian = useGuardian();
  const child = useChild();
  const consent = useDemo((s) => s.guardianStudents.find((g) => g.guardianId === guardian.id && g.studentId === child.id));
  const prefs = usePrefs();

  return (
    <div className="space-y-3">
      <PageTitle title={t('nav.settings')} />
      <section className="rounded-2xl border-2 border-success/30 bg-white p-4 shadow-card">
        <div className="flex items-center gap-2">
          <ShieldCheck size={20} className="text-success" />
          <h2 className="font-extrabold text-navy-800">{t('parent.consentTitle')}</h2>
        </div>
        <div className="mt-3 flex items-center justify-between rounded-xl bg-success-soft px-3 py-2.5">
          <span className="text-sm font-bold text-[#1C7F55]">{consent?.consent.location ? t('parent.consentOn') : t('parent.consentOff')}</span>
          {consent && <span className="text-[11px] text-[#1C7F55]">{fmt.date(consent.consent.date, { day: 'numeric', month: 'short', year: 'numeric' })}</span>}
        </div>
        <p className="mt-3 text-sm font-bold text-navy-800">{t('parent.insideOnly')}</p>
        <ul className="mt-2 space-y-1 text-xs text-ink-soft">
          <li>• {t('parent.consentPoint1')}</li>
          <li>• {t('parent.consentPoint2')}</li>
          <li>• {t('parent.consentPoint3')}</li>
        </ul>
      </section>

      <section className="rounded-2xl bg-white p-4 shadow-card">
        <h2 className="mb-1 font-extrabold text-navy-800">{t('parent.pushTitle')}</h2>
        <ul className="divide-y divide-line/70">
          {PREF_KINDS.map((k) => {
            const on = prefs.enabled[k];
            return (
              <li key={k} className="flex items-center justify-between gap-3 py-2.5">
                <span className="text-sm font-bold text-navy-800">{t(`parent.pref_${k}`)}</span>
                <button type="button" role="switch" aria-checked={on} aria-label={t(`parent.pref_${k}`)} onClick={() => prefs.toggle(k)} className={`relative h-7 w-12 rounded-full transition ${on ? 'bg-success' : 'bg-line'}`}>
                  <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? 'start-6' : 'start-1'}`} />
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="rounded-2xl bg-white p-2 shadow-card">
        <button type="button" onClick={toggleLang} className="flex w-full items-center gap-3 rounded-xl p-2.5 text-start hover:bg-bg">
          <Globe size={18} className="text-ink-mute" />
          <span className="flex-1 text-sm font-bold text-navy-800">{t('parent.language')}</span>
          <span className="text-sm text-ink-mute">{lang === 'ar' ? 'العربية' : 'English'}</span>
        </button>
        <button type="button" onClick={() => nav('/')} className="flex w-full items-center gap-3 rounded-xl p-2.5 text-start text-danger hover:bg-danger-soft">
          <LogOut size={18} />
          <span className="flex-1 text-sm font-bold">{t('common.logout')}</span>
        </button>
      </section>
      <p className="text-center text-[11px] text-ink-mute">{l(guardian.name)} · <span dir="ltr">{guardian.phone}</span></p>
    </div>
  );
}
