import React, { useMemo } from 'react';
import {
  Compass,
  HeartHandshake,
  Home,
  KeyRound,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Undo2,
  Users,
} from 'lucide-react';
import { SCENE_BACKGROUNDS } from '../data/characters';
import { ITEMS } from '../data/items';
import { STAT_META } from '../data/stats';
import { EndingMetadata, ItemId, ToneStats } from '../types/novel';
import { ResilientImage } from './ResilientImage';
import { StatIcon } from './StatIcon';

interface ChapterEndScreenProps {
  choicesMadeCount: number;
  unlockedCount: number;
  flags: string[];
  inventory: ItemId[];
  toneStats: ToneStats;
  endingMeta?: EndingMetadata;
  canRewind: boolean;
  onRewind: () => void;
  onReplay: () => void;
  onReturnTitle: () => void;
  onOpenCodex: () => void;
}

interface ReflectionItem {
  id: string;
  label: string;
  detail: string;
}

const DEFAULT_ENDING: EndingMetadata = {
  id: 'ending_default',
  title: 'Тайна Чёрной розы и Ночного охотника',
  subtitle: 'Путь · Продолжение следует',
  summary:
    'Ксюша узнала правду о пропавшей семье: королева вампиров Анна фон Финстернис оказалась её родной бабушкой, а дедушка Василий де Сомбра пал в бою, спасая жену и маленькую дочь.',
  accent: 'rose',
};

function buildChoiceReflections(
  flags: string[],
  inventory: ItemId[]
): ReflectionItem[] {
  const has = (flag: string) => flags.includes(flag);
  const items: ReflectionItem[] = [];

  // 1. Мама и двор
  if (has('asked_mama')) {
    items.push({
      id: 'mama_talk',
      label: 'Разговор с мамой во дворе',
      detail:
        'Вы расспросили маму о прошлом — она призналась, что в последнюю ночь её просили не заглядывать в старый колодец.',
    });
  } else if (has('watched_sharik')) {
    items.push({
      id: 'sharik_clue',
      label: 'След у каменного колодца',
      detail:
        has('noticed_rose_carving')
          ? 'Вы сразу пошли за Шариком и первыми заметили вырезанную на камне печать чёрной розы.'
          : 'Вы сразу последовали за Шариком к старому колодцу на краю леса.',
    });
  }

  // 2. Шкатулка и медальон
  if (has('showed_mama_locket')) {
    items.push({
      id: 'box_mama_locket',
      label: 'Медальон «Чёрная роза» показан маме',
      detail:
        'Мама узнала украшение Анны, потрясённо предупредила о колодце и поняла, что прошлое семьи вернулось.',
    });
  } else if (inventory.includes('rose_locket')) {
    items.push({
      id: 'box_secret_locket',
      label: 'Медальон «Чёрная роза» сохранён в тайне',
      detail:
        'Вы открыли резную шкатулку медным ключом и спрятали семейную реликвию в свою сумку.',
    });
  } else if (has('skipped_box')) {
    items.push({
      id: 'box_skipped',
      label: 'Шкатулка осталась запертой',
      detail:
        'Вы не стали открывать бабушкину шкатулку в горнице — медальон «Чёрная роза» так и остался дома.',
    });
  }

  // 3. Отношения с Вадимом
  if (has('vadim_saw_well')) {
    items.push({
      id: 'vadim_followed',
      label: 'Вадим тайком пошёл следом',
      detail:
        'Строгий отказ не удержал брата — он проследил за вами до яблони и видел, как туман утянул вас в колодец.',
    });
  } else if (has('promised_vadim')) {
    items.push({
      id: 'vadim_promised',
      label: 'Обещание младшему брату',
      detail:
        'Ваше спокойное обещание успокоило Вадима — он остался спать в тёплой постели.',
    });
  } else if (has('took_vadim_porch')) {
    items.push({
      id: 'vadim_porch',
      label: 'Прогулка на крыльцо с Вадимом',
      detail:
        'Вы вместе вышли на крыльцо, убедили брата, что во дворе тихо, и уберегли его от ночного колодца.',
    });
  }

  // 4. Судьба Шарика
  if (has('sharik_with_ksyusha')) {
    items.push({
      id: 'sharik_companion',
      label: 'Шарик прыгнул в портал за вами',
      detail:
        'Верный пёс оказался с вами в мире багровых трав, спас от засады в тумане и указал путь к стенам замка.',
    });
  } else if (has('sharik_stayed_village')) {
    items.push({
      id: 'sharik_village',
      label: 'Шарик остался в деревне',
      detail:
        'В последний миг вы оттолкнули пса на траву — его отчаянный лай наверху разбудит родителей.',
    });
  }

  // 5. Колодец и проникновение в замок
  if (has('used_flashlight')) {
    items.push({
      id: 'well_flashlight',
      label: 'Луч фонарика в темноте',
      detail:
        'Фонарик раскрыл багровое кольцо печати в глубине колодца и помог не растеряться в чужой темноте.',
    });
  } else if (has('fell_blindly')) {
    items.push({
      id: 'well_blind',
      label: 'Падение в неизвестность вслепую',
      detail:
        'Без фонарика вы оступились у самого края и болезненно рухнули в иной мир.',
    });
  }

  if (has('entered_secret_door')) {
    items.push({
      id: 'castle_secret',
      label: 'Тайный вход через боковую галерею',
      detail:
        'Алый ключ открыл боковую дверь — вы увидели портрет Ночного охотника ещё до встречи с Королевой.',
    });
  } else if (has('forced_main_gate')) {
    items.push({
      id: 'castle_alarm',
      label: 'Шумное вторжение через главные врата',
      detail:
        'Лязг цепей поднял тревогу в замке, и Анна фон Финстернис встретила вас как нарушительницу.',
    });
  }

  // 6. Встреча с Королевой
  if (has('showed_locket')) {
    items.push({
      id: 'queen_locket',
      label: 'Реликвия убедила Королеву',
      detail:
        'Протянутый медальон мгновенно выдал ваше родство и остановил холодный допрос.',
    });
  } else if (has('stood_ground')) {
    items.push({
      id: 'queen_bold',
      label: 'Стойкость перед владычицей',
      detail:
        'Вы не опустили взгляд — Королева сразу узнала в вашем характере Василия де Сомбра.',
    });
  } else if (has('recognized_traits')) {
    items.push({
      id: 'queen_calm',
      label: 'Семейное сходство в лунном свете',
      detail:
        'Вы спокойно отметили знакомые черты, и Анна сама разглядела в вас глаза своей дочери.',
    });
  }

  // 7. Финальный курс
  if (has('received_anna_blessing')) {
    items.push({
      id: 'finale_heir',
      label: 'Союз с бабушкой Анной',
      detail:
        'Вы приняли наследие Чёрной розы и получили древнее благословение защиты для семьи.',
    });
  } else if (has('asked_about_well')) {
    items.push({
      id: 'finale_hunter',
      label: 'Путь Ночного охотника',
      detail:
        'Вы решили выследить враждебные кланы, сорвавшие печать, прежде чем они доберутся до Вадима.',
    });
  } else if (has('demanded_return')) {
    items.push({
      id: 'finale_home',
      label: 'Отказ от мира вампиров',
      detail:
        'Вы потребовали открыть дорогу домой к родителям и брату, не поддавшись очарованию замка.',
    });
  }

  return items;
}

function getTemperamentSummary(toneStats: ToneStats): {
  title: string;
  description: string;
} {
  const { bold, caring, calm } = toneStats;
  const total = bold + caring + calm;
  if (total === 0) {
    return {
      title: 'Невыбранный путь',
      description: 'Характер Ксюши только начинает проявляться.',
    };
  }
  if (bold >= caring && bold >= calm) {
    return {
      title: 'Смелый следопыт',
      description:
        'В критические минуты Ксюша идёт вперёд, не боится рисковать и смотрит опасности прямо в глаза.',
    };
  }
  if (caring >= bold && caring >= calm) {
    return {
      title: 'Заботливая хранительница',
      description:
        'Главной опорой Ксюши остаётся любовь к Вадиму, маме и верность семье даже по ту сторону завесы.',
    };
  }
  return {
    title: 'Внимательный наблюдатель',
    description:
      'Ксюша полагается на рассудительность, осторожность и мелкие зацепки, прежде чем делать шаг.',
  };
}

export const ChapterEndScreen: React.FC<ChapterEndScreenProps> = ({
  choicesMadeCount,
  unlockedCount,
  flags,
  inventory,
  toneStats,
  endingMeta,
  canRewind,
  onRewind,
  onReplay,
  onReturnTitle,
  onOpenCodex,
}) => {
  const ending = endingMeta || DEFAULT_ENDING;
  const isBadEnding = Boolean(ending.isBadEnding);

  const reflections = useMemo(
    () => buildChoiceReflections(flags, inventory),
    [flags, inventory]
  );

  const temperament = useMemo(
    () => getTemperamentSummary(toneStats),
    [toneStats]
  );

  const borderAccentClass =
    ending.accent === 'hunter'
      ? 'border-[#b8493c]/65'
      : ending.accent === 'home'
        ? 'border-[#9e8458]/65'
        : ending.accent === 'shadow'
          ? 'border-[#5a4a6e]/70'
          : 'border-[#962034]/65';

  const subtitleAccentClass =
    ending.accent === 'hunter'
      ? 'text-[#f09684]'
      : ending.accent === 'home'
        ? 'text-[#dfc08d]'
        : ending.accent === 'shadow'
          ? 'text-[#c0b0d6]'
          : 'text-[#e27a8b]';

  const backdropUrl = isBadEnding
    ? SCENE_BACKGROUNDS.vampire_valley.url
    : SCENE_BACKGROUNDS.castle_hall.url;

  return (
    <div className="relative min-h-screen supports-[height:100dvh]:min-h-dvh w-full overflow-y-auto bg-[#07050b] text-[#f3efea] flex items-center justify-center p-3 sm:p-6">
      <div className="fixed inset-0 pointer-events-none">
        <ResilientImage
          src={backdropUrl}
          alt={ending.title}
          fallbackTitle={ending.title}
          atmosphere="mystic"
          className="w-full h-full object-cover object-center opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#07050b] via-[#090611]/88 to-[#07050b]/92" />
      </div>

      <div
        className={`relative z-10 max-w-3xl w-full rounded-2xl bg-[#100c17]/94 border ${borderAccentClass} p-4 sm:p-8 shadow-[0_30px_80px_rgba(0,0,0,0.9)] backdrop-blur-xl my-2 sm:my-4`}
      >
        <div className="flex items-center gap-2 mb-2">
          {isBadEnding ? (
            <ShieldAlert
              className="w-4 h-4 text-[#c0b0d6] shrink-0"
              aria-hidden="true"
            />
          ) : (
            <Sparkles
              className={`w-4 h-4 ${subtitleAccentClass} shrink-0`}
              aria-hidden="true"
            />
          )}
          <p className={`text-xs font-medium tracking-wide ${subtitleAccentClass}`}>
            {ending.subtitle}
          </p>
        </div>

        <h1
          className="text-3xl sm:text-4xl font-semibold text-white mb-3"
          style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
        >
          {ending.title}
        </h1>
        <p className="text-sm sm:text-base text-[#d9cedc] leading-relaxed mb-6">
          {ending.summary}
        </p>

        {/* Summary Stats */}
        <div className="py-3.5 border-y border-white/10 mb-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-[#cfc4d4] tabular-nums">
          <div>
            <span className="text-[#96899d] mr-1.5">Решений принято:</span>
            <span className="font-semibold text-white">{choicesMadeCount}</span>
          </div>
          <div>
            <span className="text-[#96899d] mr-1.5">Персонажи:</span>
            <span className="font-semibold text-white">{unlockedCount} / 7</span>
          </div>
          <div>
            <span className="text-[#96899d] mr-1.5">Предметы:</span>
            <span className="font-semibold text-white">{inventory.length} / 4</span>
          </div>
        </div>

        {/* Temperament & Relics Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="rounded-xl bg-[#16111f]/90 border border-white/10 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#b5a7bc] mb-1.5">
              <HeartHandshake className="w-3.5 h-3.5 text-[#e27a8b]" aria-hidden="true" />
              <span>Характер Ксюши: {temperament.title}</span>
            </div>
            <p className="text-xs text-[#d1c7d6] leading-relaxed mb-3">
              {temperament.description}
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-[#a89cad] tabular-nums pt-2 border-t border-white/5">
              <span className="inline-flex items-center gap-1">
                <StatIcon tone="caring" className={`w-3.5 h-3.5 ${STAT_META.caring.mysticTextClass}`} />
                Забота: <strong className="text-white">{toneStats.caring}</strong>
              </span>
              <span className="inline-flex items-center gap-1">
                <StatIcon tone="bold" className={`w-3.5 h-3.5 ${STAT_META.bold.mysticTextClass}`} />
                Смелость: <strong className="text-white">{toneStats.bold}</strong>
              </span>
              <span className="inline-flex items-center gap-1">
                <StatIcon tone="calm" className={`w-3.5 h-3.5 ${STAT_META.calm.mysticTextClass}`} />
                Осторожность: <strong className="text-white">{toneStats.calm}</strong>
              </span>
            </div>
          </div>

          <div className="rounded-xl bg-[#16111f]/90 border border-white/10 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#b5a7bc] mb-2">
              <KeyRound className="w-3.5 h-3.5 text-[#dfc08d]" aria-hidden="true" />
              <span>Найденные вещи и реликвии</span>
            </div>
            {inventory.length === 0 ? (
              <p className="text-xs text-[#9b8fa1] leading-relaxed">
                В этой истории вы прошли без найденных предметов в сумке — попробуйте осмотреть сцены внимательнее при повторном прохождении.
              </p>
            ) : (
              <ul className="space-y-1.5">
                {inventory.map((itemId) => (
                  <li
                    key={itemId}
                    className="text-xs text-[#e8dfeb] flex items-baseline justify-between gap-2"
                  >
                    <span className="font-medium">{ITEMS[itemId].name}</span>
                    <span className="text-[11px] text-[#9b8fa1] shrink-0">
                      {ITEMS[itemId].shortHint}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Choice Reflection Chronicle */}
        <div className="mb-7">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#b5a7bc] mb-3">
            <Compass className="w-3.5 h-3.5 text-[#e27a8b]" aria-hidden="true" />
            <span>Отражение ваших выборов</span>
          </div>

          {reflections.length === 0 ? (
            <p className="text-xs text-[#9b8fa1]">
              Ключевые развилки отразятся здесь по мере принятия решений.
            </p>
          ) : (
            <div className="max-h-56 overflow-y-auto vn-scroll pr-1 space-y-2.5">
              {reflections.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl bg-white/[0.035] border border-white/10 px-3.5 py-2.5"
                >
                  <p className="text-xs font-semibold text-white">
                    {item.label}
                  </p>
                  <p className="text-xs text-[#c7bcc8] leading-relaxed mt-0.5">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3">
          {isBadEnding && canRewind && (
            <button
              type="button"
              onClick={onRewind}
              className="min-h-[44px] px-5 py-3 rounded-xl bg-[#9e1c2b] hover:bg-[#b52233] text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e85d6f]"
            >
              <Undo2 className="w-4 h-4" aria-hidden="true" />
              Вернуться к последнему выбору
            </button>
          )}

          <button
            type="button"
            onClick={onReplay}
            className={`min-h-[44px] px-5 py-3 rounded-xl text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none ${
              isBadEnding && canRewind
                ? 'bg-white/10 hover:bg-white/15 border border-white/15 text-[#f3efea] focus-visible:ring-2 focus-visible:ring-white/40'
                : 'bg-[#9e1c2b] hover:bg-[#b52233] text-white focus-visible:ring-2 focus-visible:ring-[#e85d6f]'
            }`}
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            Пройти главу заново
          </button>

          <button
            type="button"
            onClick={onOpenCodex}
            className="min-h-[44px] px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-[#f3efea] text-sm font-medium transition-colors inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
          >
            <Users className="w-4 h-4" aria-hidden="true" />
            Хроника персонажей
          </button>

          <button
            type="button"
            onClick={onReturnTitle}
            className="min-h-[44px] px-5 py-3 rounded-xl bg-transparent hover:bg-white/5 border border-white/15 text-[#cbbec9] text-sm font-medium transition-colors inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            На обложку
          </button>
        </div>
      </div>
    </div>
  );
};
