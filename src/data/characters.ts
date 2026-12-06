import { CharacterId, CharacterProfile, SceneId } from '../types/novel';

export const SCENE_BACKGROUNDS: Record<
  SceneId,
  { url: string; label: string; subtitle: string }
> = {
  village_day: {
    url: './src/assets/images/scene_village_house_day_1795270863936.jpg',
    label: 'Старый деревенский дом',
    subtitle: 'Окраина забытой деревни · Поздний день',
  },
  evening_room: {
    url: './src/assets/images/scene_evening_room_1795270863951.jpg',
    label: 'Горница бабушки и дедушки',
    subtitle: 'Старый бревенчатый дом · Поздний вечер',
  },
  well_night: {
    url: './src/assets/images/scene_mystic_well_night_1795270863462.jpg',
    label: 'Старый каменный колодец',
    subtitle: 'Край деревни у леса · Полночь',
  },
  well_portal: {
    url: './src/assets/images/scene_well_portal_1795285784483.jpg',
    label: 'Завеса старого колодца',
    subtitle: 'Переход между мирами · Глубина шахты',
  },
  vampire_valley: {
    url: './src/assets/images/scene_vampire_valley_1795270863416.jpg',
    label: 'Долина багровых трав',
    subtitle: 'Иной мир · Под чужой луной',
  },
  castle_hall: {
    url: './src/assets/images/scene_castle_hall_1795270864497.jpg',
    label: 'Тронный зал Чёрной розы',
    subtitle: 'Главный чёрный замок · Глубокая ночь',
  },
  memory_battle: {
    url: './src/assets/images/scene_memory_battle_clean_1795350076515.jpg',
    label: 'Воспоминание: Последний рубеж',
    subtitle: 'Двадцать лет назад · Двор старой цитадели',
  },
};

export const CHARACTERS: Record<CharacterId, CharacterProfile> = {
  ksyusha: {
    id: 'ksyusha',
    name: 'Ксюша',
    ageLabel: '16 лет',
    role: 'Главная героиня · Рассказчица',
    appearance:
      'Тёплый золотистый блонд, волосы по пояс, голубые глаза. Жёлтая футболка, синие джинсы с коричневым ремнём и коричневая сумка-почтальонка через плечо.',
    description:
      'Решительная и наблюдательная девушка, которая больше всего переживает за младшего брата. Даже когда здравый смысл шепчет остаться дома, она не может пройти мимо чужой тревоги.',
    portraitUrl: './src/assets/images/char_ksyusha_final_1795351344202.jpg',
    spriteUrl: './src/assets/images/sprite_ksyusha_calm_v4_1795351345725.png',
    moodSpriteUrls: {
      surprised: './src/assets/images/sprite_ksyusha_worried_v4_1795351347643.png',
      sad: './src/assets/images/sprite_ksyusha_sad_v4_1795351346884.png',
    },
  },
  vadim: {
    id: 'vadim',
    name: 'Вадим',
    ageLabel: '8 лет',
    role: 'Младший брат Ксюши',
    appearance:
      'Короткие тёмно-русые волосы, карие глаза. Зелёная футболка и чёрные шорты.',
    description:
      'Не по годам чуткий мальчик, первым заметивший, что у старого колодца по вечерам творится что-то неестественное.',
    portraitUrl: './src/assets/images/char_vadim_1795270864124.jpg',
    spriteUrl: './src/assets/images/sprite_vadim_1795287578797.png',
    moodSpriteUrls: {
      surprised: './src/assets/images/sprite_vadim_surprised_1795344896626.png',
    },
  },
  mama: {
    id: 'mama',
    name: 'Мама',
    ageLabel: '40 лет',
    role: 'Мать Ксюши и Вадима',
    appearance:
      'Блондинка со стрижкой каре, голубые глаза. Белая футболка и синие джинсы.',
    description:
      'Выросла без родителей, которые загадочно исчезли много лет назад. Старается беречь семью от тяжёлых воспоминаний, но возвращение в старую деревню даётся ей непросто.',
    portraitUrl: './src/assets/images/char_mama_1795270863762.jpg',
    spriteUrl: './src/assets/images/sprite_mama_1795287577809.png',
    moodSpriteUrls: {
      surprised: './src/assets/images/sprite_mama_surprised_1795344895995.png',
      thoughtful: './src/assets/images/sprite_mama_thoughtful_1796548011555.png',
    },
  },
  papa: {
    id: 'papa',
    name: 'Папа',
    ageLabel: '43 года',
    role: 'Отец Ксюши и Вадима',
    appearance:
      'Короткие тёмно-русые волосы, карие глаза. Чёрная футболка и синие джинсы.',
    description:
      'Спокойный и рассудительный глава семьи. Пытается объяснить всё усталостью и старыми деревенскими байками, чтобы дети не боялись.',
    portraitUrl: './src/assets/images/char_papa_1795270937250.jpg',
    spriteUrl: './src/assets/images/sprite_papa_1795287577417.png',
    moodSpriteUrls: {
      surprised: './src/assets/images/sprite_papa_surprised_1795344894399.png',
    },
  },
  sharik: {
    id: 'sharik',
    name: 'Шарик',
    ageLabel: 'Дворняжка',
    role: 'Верный семейный пёс',
    appearance:
      'Лохматая рыже-бурая дворняжка с тёмной спинкой и насторожёнными янтарными глазами.',
    description:
      'Безобидный на вид деревенский пёс, чьё острое чутьё первым уловило зов из глубины каменного колодца.',
    portraitUrl: './src/assets/images/char_sharik_1795270863325.jpg',
    spriteUrl: './src/assets/images/sprite_sharik_1795287579382.png',
    moodSpriteUrls: {
      surprised: './src/assets/images/sprite_sharik_surprised_1795344896470.png',
    },
  },
  anna: {
    id: 'anna',
    name: 'Незнакомка на троне',
    title: 'Королева вампиров',
    ageLabel: '60 лет (на вид)',
    role: 'Владычица Чёрного замка',
    appearance:
      'Белые волосы в строгом пучке, бледная кожа, тёмно-красные глаза, старинные украшения и чёрное платье.',
    description:
      'Величественная и загадочная правительница мира багровых трав. За холодным королевским взглядом скрывается боль долгой разлуки.',
    portraitUrl: './src/assets/images/char_anna_1795270864096.jpg',
    spriteUrl: './src/assets/images/sprite_anna_queen_1795287578078.png',
    moodSpriteUrls: {
      surprised: './src/assets/images/sprite_anna_tender_1795287577575.png',
      strict: './src/assets/images/sprite_anna_strict_1795345485392.png',
    },
    revealedName: 'Бабушка Анна (Анна фон Финстернис)',
    revealedTitle: 'Чёрная роза · Королева вампиров',
    revealedAfterNodeId: 'n42_reveal_anna',
  },
  vasily: {
    id: 'vasily',
    name: 'Дедушка Василий',
    title: 'Василий де Сомбра · Ночной охотник',
    ageLabel: '40 лет (на момент гибели)',
    role: 'Легендарный защитник',
    appearance:
      'Короткие чёрные волосы, тёмно-красные глаза, чёрный плащ с капюшоном и охотничий лук за спиной.',
    description:
      'Муж Анны фон Финстернис и родной дедушка Ксюши. Погиб в неравном бою с враждебными вампирами, спасая жену и маленькую дочь — будущую маму Ксюши.',
    portraitUrl: './src/assets/images/char_vasily_1795270864477.jpg',
    spriteUrl: './src/assets/images/sprite_vasily_1795287579554.png',
  },
};
