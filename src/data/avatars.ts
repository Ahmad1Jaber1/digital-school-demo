import type { AvatarSpec } from '@/types';
import type { Rng } from '@/lib/prng';

// Cartoon avatars only — never real child photos (DEMO_SPEC §3, §8).
export const SKIN = ['#FFDBAC', '#F9D7C0', '#F1C27D', '#E0AC69', '#C68642', '#A86B3C', '#8D5524'];
export const HAIR = ['#2B1B12', '#1C1C1C', '#4A2F1B', '#6B4226', '#8A4B23', '#B5651D', '#D9A066'];
export const SHIRT = ['#FF7EB6', '#4CC9F0', '#8BD346', '#FFC93C', '#9B6DFF', '#FF8A5B', '#1E8FA5', '#F15BB5', '#00BBF9'];
export const AV_BG = ['#FFE5EC', '#E0F4FF', '#EAF7D9', '#FFF4CC', '#EFE6FF', '#FFE8DC', '#DDF3F6'];

export function makeAvatar(rng: Rng, gender: 'f' | 'm'): AvatarSpec {
  const accessories: AvatarSpec['accessory'][] =
    gender === 'f' ? ['none', 'none', 'bow', 'bow', 'glasses', 'freckles'] : ['none', 'none', 'cap', 'glasses', 'freckles'];
  const styles: AvatarSpec['hairStyle'][] = gender === 'f' ? [2, 3, 4, 5] : [0, 1, 0, 1];
  return {
    skin: rng.pick(SKIN),
    hair: rng.pick(HAIR),
    hairStyle: rng.pick(styles),
    shirt: rng.pick(SHIRT),
    bg: rng.pick(AV_BG),
    accessory: rng.pick(accessories),
    gender,
  };
}
