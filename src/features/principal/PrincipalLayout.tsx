import { AdultShell } from '@/components/layout/AdultShell';
import { InitialsAvatar } from '@/components/ui/Avatar';
import { NAV } from '@/features/navConfig';
import { useDemo } from '@/store/demoStore';
import { useLocale } from '@/lib/useLocale';

export function PrincipalLayout() {
  const { l, lang } = useLocale();
  const principal = useDemo((s) => s.principal);
  return (
    <AdultShell
      role="principal"
      nav={NAV.principal}
      userName={l(principal.name)}
      userAvatar={<InitialsAvatar text={lang === 'ar' ? 'م ع' : 'MO'} color="#1E8FA5" size={34} />}
      recipientId={principal.id}
    />
  );
}
