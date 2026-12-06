import { CharacterId, SpriteMood, StoryNode } from '../types/novel';

export interface StageDirection {
  /** Whether Ksyusha appears on the left edge */
  showLeftKsyusha: boolean;
  ksyushaMood: SpriteMood;
  /** Which companion appears on stage (null = none) */
  rightCharacterId: CharacterId | null;
  rightMood: SpriteMood;
  /** Horizontal alignment for the companion slot */
  rightSide: 'right' | 'center';
}

const STAGE_OVERRIDES: Record<string, Partial<StageDirection>> = {
  // Part 1: Arrival at village house
  n01_arrival: { showLeftKsyusha: true, ksyushaMood: 'default', rightCharacterId: null },
  n02_house_look: { showLeftKsyusha: true, ksyushaMood: 'default', rightCharacterId: null },
  n03_mama_sigh: { rightCharacterId: 'mama', rightMood: 'default' },
  n04_papa_bags: { rightCharacterId: 'papa', rightMood: 'default' },
  n04b_mama_key_request: { rightCharacterId: 'mama', rightMood: 'default' },
  n05_search_porch: { rightCharacterId: null },
  n06a_ask_mama: { rightCharacterId: 'mama', rightMood: 'thoughtful' },
  n06b_watch_sharik: { rightCharacterId: 'sharik', rightMood: 'default' },
  n07_sharik_barking: { ksyushaMood: 'surprised', rightCharacterId: 'sharik', rightMood: 'surprised' },
  n08_well_first_sight: { ksyushaMood: 'surprised', rightCharacterId: 'sharik', rightMood: 'surprised' },
  n08b_well_detail: { ksyushaMood: 'surprised', rightCharacterId: 'sharik', rightMood: 'default' },
  n08c_well_rose_clue: { ksyushaMood: 'surprised', rightCharacterId: 'sharik', rightMood: 'surprised' },
  n09_vadim_runs: { ksyushaMood: 'default', rightCharacterId: 'vadim', rightMood: 'default' },
  n10_ksyusha_well_answer: { ksyushaMood: 'default', rightCharacterId: 'vadim', rightMood: 'default' },
  n10b_sharik_reluctant: { ksyushaMood: 'default', rightCharacterId: 'sharik', rightMood: 'default' },

  // Part 2: Evening room
  n11_evening_transition: { ksyushaMood: 'default', rightCharacterId: null },
  n12_old_photos: { ksyushaMood: 'default', rightCharacterId: null },
  n12c_locked_box: { ksyushaMood: 'default', rightCharacterId: null },
  n12d_missing_key: { ksyushaMood: 'surprised', rightCharacterId: null },
  n12d_porch_key_search: { rightCharacterId: null },
  n12d_key_left_behind: { ksyushaMood: 'sad', rightCharacterId: null },
  n12e_box_opened: { ksyushaMood: 'default', rightCharacterId: null },
  n12f_mama_enters_box: { ksyushaMood: 'surprised', rightCharacterId: 'mama', rightMood: 'thoughtful' },
  n12g_mama_locket_shock: { ksyushaMood: 'sad', rightCharacterId: 'mama', rightMood: 'surprised' },
  n12h_locket_hidden: { ksyushaMood: 'default', rightCharacterId: null },
  n13_parents_sleep: { ksyushaMood: 'default', rightCharacterId: 'papa', rightMood: 'default' },
  n14_vadim_comes: { ksyushaMood: 'surprised', rightCharacterId: 'vadim', rightMood: 'surprised' },
  n15_vadim_whispers: { ksyushaMood: 'surprised', rightCharacterId: 'vadim', rightMood: 'surprised' },
  n16_vadim_pleads: { ksyushaMood: 'surprised', rightCharacterId: 'vadim', rightMood: 'surprised' },
  n17_ksyusha_worry: { ksyushaMood: 'surprised', rightCharacterId: 'vadim', rightMood: 'surprised' },
  n18a_promise: { ksyushaMood: 'default', rightCharacterId: 'vadim', rightMood: 'default' },
  n18b_strict: { ksyushaMood: 'default', rightCharacterId: 'vadim', rightMood: 'surprised' },
  n18c_vadim_porch: { ksyushaMood: 'default', rightCharacterId: 'vadim', rightMood: 'default' },
  n18d_search_room: { rightCharacterId: null },

  // Part 3: Midnight well
  n19_midnight_prep: { ksyushaMood: 'surprised', rightCharacterId: null },
  n20_well_night_view: { ksyushaMood: 'surprised', rightCharacterId: 'sharik', rightMood: 'default' },
  n21_sharik_warning: { ksyushaMood: 'surprised', rightCharacterId: 'sharik', rightMood: 'surprised' },
  n21b_vadim_sneaks: { ksyushaMood: 'surprised', rightCharacterId: 'vadim', rightMood: 'surprised' },
  n22_well_investigate_choice: { ksyushaMood: 'surprised', rightCharacterId: 'sharik', rightMood: 'surprised' },
  n22a_flashlight_seal: { ksyushaMood: 'surprised', rightCharacterId: 'sharik', rightMood: 'surprised' },
  n22b_need_flashlight: { ksyushaMood: 'surprised', rightCharacterId: 'sharik', rightMood: 'default' },
  n23_pulled_in: { ksyushaMood: 'surprised', rightCharacterId: 'sharik', rightMood: 'surprised' },
  n23a_sharik_stays: { ksyushaMood: 'sad', rightCharacterId: 'sharik', rightMood: 'surprised' },
  n23a_sharik_falls: { ksyushaMood: 'surprised', rightCharacterId: 'sharik', rightMood: 'surprised' },
  n23b_portal_abyss: { showLeftKsyusha: true, ksyushaMood: 'surprised', rightCharacterId: null },

  // Part 4: Vampire valley
  n24_wake_up: { ksyushaMood: 'surprised', rightCharacterId: null },
  n24b_sharik_wakes_ksyusha: { ksyushaMood: 'default', rightCharacterId: 'sharik', rightMood: 'default' },
  n24c_bruised_landing: { ksyushaMood: 'sad', rightCharacterId: null },
  n25_confusion: { ksyushaMood: 'surprised', rightCharacterId: null },
  n26_red_grass: { ksyushaMood: 'surprised', rightCharacterId: null },
  n27_vampire_realization: { ksyushaMood: 'surprised', rightCharacterId: null },
  n27b_mist_rift: { ksyushaMood: 'surprised', rightCharacterId: null },
  n27c_sharik_saves_mist: { ksyushaMood: 'surprised', rightCharacterId: 'sharik', rightMood: 'surprised' },
  n27_bad_end_lost: { ksyushaMood: 'sad', rightCharacterId: null },
  n28b_search_valley: { rightCharacterId: null },
  n28_sharik_scent: { ksyushaMood: 'default', rightCharacterId: 'sharik', rightMood: 'default' },
  n28_walk_castle: { ksyushaMood: 'surprised', rightCharacterId: null },
  n28d_locked_door: { ksyushaMood: 'surprised', rightCharacterId: null },

  // Part 5: Castle Hall & Queen Anna
  n29a_secret_gallery: { ksyushaMood: 'surprised', rightCharacterId: null },
  n29b_alarm_entrance: { ksyushaMood: 'surprised', rightCharacterId: null },
  n29_enter_castle: { ksyushaMood: 'surprised', rightCharacterId: null },
  n30_see_queen: { ksyushaMood: 'surprised', rightCharacterId: 'anna', rightMood: 'default' },
  n31_queen_speaks: { ksyushaMood: 'surprised', rightCharacterId: 'anna', rightMood: 'default' },
  n31b_queen_strict: { ksyushaMood: 'surprised', rightCharacterId: 'anna', rightMood: 'strict' },
  n32_ksyusha_fear: { ksyushaMood: 'surprised', rightCharacterId: 'anna', rightMood: 'default' },
  n32b_locket_reaction: { ksyushaMood: 'surprised', rightCharacterId: 'anna', rightMood: 'strict' },
  n32c_flee_attempt: { ksyushaMood: 'surprised', rightCharacterId: 'anna', rightMood: 'strict' },
  n32d_flashlight_escape_try: { ksyushaMood: 'surprised', rightCharacterId: 'anna', rightMood: 'strict' },
  n32_bad_end_tower: { ksyushaMood: 'sad', rightCharacterId: 'anna', rightMood: 'strict' },
  n33a_queen_bold_reaction: { ksyushaMood: 'default', rightCharacterId: 'anna', rightMood: 'default' },
  n33_queen_notices: { ksyushaMood: 'surprised', rightCharacterId: 'anna', rightMood: 'default' },
  n34_anna_shock: { ksyushaMood: 'surprised', rightCharacterId: 'anna', rightMood: 'default' },
  n35_ksyusha_name: { ksyushaMood: 'surprised', rightCharacterId: 'anna', rightMood: 'default' },

  // Part 6: Confession & Memory of Vasily
  n42_reveal_anna: { ksyushaMood: 'surprised', rightCharacterId: 'anna', rightMood: 'surprised' },
  n43_ksyusha_disbelief: { ksyushaMood: 'surprised', rightCharacterId: 'anna', rightMood: 'surprised' },
  n44_anna_explains_world: { ksyushaMood: 'sad', rightCharacterId: 'anna', rightMood: 'surprised' },
  n44b_anna_about_mama: { ksyushaMood: 'sad', rightCharacterId: 'anna', rightMood: 'surprised' },
  n44c_anna_reacts_mama_locket: { ksyushaMood: 'sad', rightCharacterId: 'anna', rightMood: 'surprised' },
  n45_ask_vasily: { ksyushaMood: 'sad', rightCharacterId: 'anna', rightMood: 'surprised' },
  n46_memory_shift: { showLeftKsyusha: false, rightCharacterId: 'vasily', rightMood: 'default', rightSide: 'center' },
  n47_vasily_sacrifice: { showLeftKsyusha: false, rightCharacterId: 'vasily', rightMood: 'default', rightSide: 'center' },
  n48_saving_mama: { showLeftKsyusha: false, rightCharacterId: 'vasily', rightMood: 'default', rightSide: 'center' },
  n49_return_to_hall: { showLeftKsyusha: true, ksyushaMood: 'sad', rightCharacterId: 'anna', rightMood: 'surprised' },

  // Finale routes
  n50a_heir_path: { showLeftKsyusha: true, ksyushaMood: 'default', rightCharacterId: 'anna', rightMood: 'surprised' },
  n50a_sharik_echo: { showLeftKsyusha: true, ksyushaMood: 'default', rightCharacterId: 'sharik', rightMood: 'default' },
  n51a_ending_heir: { showLeftKsyusha: true, ksyushaMood: 'default', rightCharacterId: 'anna', rightMood: 'surprised' },
  n50b_hunter_path: { showLeftKsyusha: true, ksyushaMood: 'default', rightCharacterId: 'anna', rightMood: 'strict' },
  n50b_gallery_clue: { showLeftKsyusha: true, ksyushaMood: 'default', rightCharacterId: 'anna', rightMood: 'default' },
  n51b_ending_hunter: { showLeftKsyusha: true, ksyushaMood: 'default', rightCharacterId: 'anna', rightMood: 'default' },
  n50c_home_path: { showLeftKsyusha: true, ksyushaMood: 'sad', rightCharacterId: 'anna', rightMood: 'surprised' },
  n50c_vadim_danger: { showLeftKsyusha: true, ksyushaMood: 'surprised', rightCharacterId: 'anna', rightMood: 'strict' },
  n51c_ending_home: { showLeftKsyusha: true, ksyushaMood: 'surprised', rightCharacterId: 'anna', rightMood: 'surprised' },
};

export function resolveStageDirection(node: StoryNode): StageDirection {
  const override = STAGE_OVERRIDES[node.id] || {};
  const fallbackRight: CharacterId | null =
    node.portraitId && node.portraitId !== 'ksyusha'
      ? node.portraitId
      : node.speakerId && node.speakerId !== 'ksyusha'
        ? node.speakerId
        : null;

  return {
    showLeftKsyusha: override.showLeftKsyusha ?? true,
    ksyushaMood: node.spriteMood ?? override.ksyushaMood ?? 'default',
    rightCharacterId:
      node.companionId !== undefined
        ? node.companionId
        : override.rightCharacterId !== undefined
          ? override.rightCharacterId
          : fallbackRight,
    rightMood: override.rightMood ?? 'default',
    rightSide: override.rightSide ?? 'right',
  };
}
