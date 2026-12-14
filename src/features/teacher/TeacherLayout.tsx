import { AdultShell } from '@/components/layout/AdultShell';
import { InitialsAvatar } from '@/components/ui/Avatar';
import { NAV } from '@/features/navConfig';
import { useDemo } from '@/store/demoStore';
import { useSession } from '@/store/session';
import { useLocale } from '@/lib/useLocale';

export function useTeacher() {
  const id = useSession((s) => s.teacherId);
  return useDemo((s) => s.teachers.find((x) => x.id === id) ?? s.teachers[0]);
}

export function TeacherLayout() {
  const { l } = useLocale();
  const teacher = useTeacher();
  return (
    <AdultShell
      role="teacher"
      bannerClassIds={teacher.classIds}
      nav={NAV.teacher}
      userName={l(teacher.name)}
      userAvatar={<InitialsAvatar text={l(teacher.initials)} color={teacher.color} size={34} />}
      recipientId={teacher.id}
      showBanner
    />
  );
}
