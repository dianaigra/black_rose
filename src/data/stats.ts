import { ChoiceTone } from '../types/novel';

export interface StatDisplayMeta {
  id: ChoiceTone;
  label: string;
  shortDesc: string;
  mysticBadgeClass: string;
  calmBadgeClass: string;
  mysticTextClass: string;
  calmTextClass: string;
}

export const STAT_META: Record<ChoiceTone, StatDisplayMeta> = {
  caring: {
    id: 'caring',
    label: 'Забота',
    shortDesc: 'тепло, внимание к близким и семье',
    mysticBadgeClass:
      'bg-[#381423]/90 text-[#f8a6b5] border-[#c43a5a]/55',
    calmBadgeClass:
      'bg-[#f3e2e4]/90 text-[#8a233d] border-[#c4687d]/50',
    mysticTextClass: 'text-[#f48fa2]',
    calmTextClass: 'text-[#9c2845]',
  },
  bold: {
    id: 'bold',
    label: 'Смелость',
    shortDesc: 'решительность и готовность к риску',
    mysticBadgeClass:
      'bg-[#361c10]/90 text-[#fbbf77] border-[#d97736]/55',
    calmBadgeClass:
      'bg-[#f7e7d4]/90 text-[#964512] border-[#c97a3a]/50',
    mysticTextClass: 'text-[#f7b160]',
    calmTextClass: 'text-[#9e4914]',
  },
  calm: {
    id: 'calm',
    label: 'Осторожность',
    shortDesc: 'наблюдательность и трезвый расчёт',
    mysticBadgeClass:
      'bg-[#172336]/90 text-[#9ec5f8] border-[#4b7ec2]/55',
    calmBadgeClass:
      'bg-[#e2ebf5]/90 text-[#264b73] border-[#6189b5]/50',
    mysticTextClass: 'text-[#8dbcf7]',
    calmTextClass: 'text-[#2b5480]',
  },
};
