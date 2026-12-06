export type AtmosphereMode = 'calm' | 'mystic';

export type CharacterId =
  | 'ksyusha'
  | 'vadim'
  | 'mama'
  | 'papa'
  | 'anna'
  | 'vasily'
  | 'sharik';

export type SceneId =
  | 'village_day'
  | 'evening_room'
  | 'well_night'
  | 'well_portal'
  | 'vampire_valley'
  | 'castle_hall'
  | 'memory_battle';

export type ItemId =
  | 'copper_key'
  | 'flashlight'
  | 'rose_locket'
  | 'crimson_key';

export interface InventoryItem {
  id: ItemId;
  name: string;
  shortHint: string;
  description: string;
  foundAt: string;
}

export interface SceneHotspot {
  id: string;
  label: string;
  /** Percentage coordinates (0-100) on the stage backdrop */
  xPercent: number;
  yPercent: number;
  /** Item hidden here, if any */
  givesItemId?: ItemId;
  /** Message shown when the item is found here */
  foundMessage?: string;
  /** Message shown when this spot is searched and turns out empty */
  emptyMessage?: string;
}

export type SpriteMood = 'default' | 'surprised' | 'strict' | 'sad' | 'thoughtful';

export interface CharacterProfile {
  id: CharacterId;
  name: string;
  title?: string;
  ageLabel: string;
  role: string;
  appearance: string;
  description: string;
  portraitUrl: string;
  /** Transparent PNG standing/waist-up sprite for the live stage */
  spriteUrl: string;
  /** Alternate transparent PNG poses/expressions */
  moodSpriteUrls?: Partial<Record<SpriteMood, string>>;
  revealedName?: string;
  revealedTitle?: string;
  revealedAfterNodeId?: string;
}

export type ChoiceTone = 'calm' | 'bold' | 'caring';

export interface ToneStats {
  bold: number;
  caring: number;
  calm: number;
}

export interface StoryChoice {
  id: string;
  text: string;
  nextNodeId: string;
  flag?: string;
  tone?: ChoiceTone;
  /** If set, this choice only appears or unlocks when the player owns this item */
  requiresItemId?: ItemId;
  /** If set, this choice is hidden when the player owns this item */
  excludesItemId?: ItemId;
  /** Alternative node if the player does NOT have the item (optional) */
  missingItemNextNodeId?: string;
  /** Visibility conditions based on prior story flags */
  requiresFlag?: string;
  excludesFlag?: string;
  requiresAllFlags?: string[];
  requiresAnyFlag?: string[];
}

export interface ConditionalBranch {
  nextNodeId: string;
  requiresFlag?: string;
  excludesFlag?: string;
  requiresAllFlags?: string[];
  requiresAnyFlag?: string[];
  requiresItemId?: ItemId;
  excludesItemId?: ItemId;
  minBold?: number;
  minCaring?: number;
  minCalm?: number;
}

export interface EndingMetadata {
  id: string;
  title: string;
  subtitle: string;
  summary: string;
  isBadEnding?: boolean;
  accent?: 'rose' | 'hunter' | 'home' | 'shadow';
}

export interface StoryNode {
  id: string;
  actTitle: string;
  locationLabel: string;
  scene: SceneId;
  atmosphere: AtmosphereMode;
  /** Who is speaking. Null for Ksyusha's internal 1st-person narration */
  speakerId?: CharacterId | null;
  /** Explicit portrait/right-stage character to show */
  portraitId?: CharacterId;
  /** Explicit companion on the right side of the stage */
  companionId?: CharacterId | null;
  /** Emotional sprite pose for active characters */
  spriteMood?: SpriteMood;
  /** Override speaker label (e.g., before Grandma Anna's identity is revealed) */
  speakerAlias?: string;
  /** Optional subtle visual effect */
  effect?: 'none' | 'tremor' | 'flash' | 'mist-surge';
  text: string;
  nextNodeId?: string;
  /** Ordered conditional transitions evaluated before falling back to nextNodeId */
  conditionalNextNodes?: ConditionalBranch[];
  /** Optional conditional redirect if player lacks a required item */
  checkItemId?: ItemId;
  missingItemNodeId?: string;
  /** Flags automatically granted upon entering this node */
  setsFlags?: string[];
  choices?: StoryChoice[];
  /** Interactive hotspots on the current scene for finding items */
  searchHotspots?: SceneHotspot[];
  /** Optional item automatically awarded on entering this node */
  grantsItemId?: ItemId;
  unlocksCharacterIds?: CharacterId[];
  isChapterEnd?: boolean;
  endingMeta?: EndingMetadata;
}

export interface BacklogEntry {
  nodeId: string;
  speakerLabel: string;
  text: string;
  atmosphere: AtmosphereMode;
  chosenText?: string;
}

export interface HistorySnapshot {
  nodeId: string;
  inventory: ItemId[];
  inspectedSpotIds?: string[];
  unlockedCharacterIds: CharacterId[];
  revealedAnna: boolean;
  choicesMadeCount: number;
  flags: string[];
  toneStats?: ToneStats;
  showStatHints?: boolean;
}

export type TextSpeed = 'normal' | 'fast' | 'instant';

export interface UserPreferences {
  soundEnabled: boolean;
  musicVolume: number;
  ambienceVolume: number;
  sfxVolume: number;
  textSpeed: TextSpeed;
}

export interface ManualSaveSlot {
  slotId: number;
  actTitle: string;
  locationLabel: string;
  scene: SceneId;
  atmosphere: AtmosphereMode;
  speakerLabel: string;
  textPreview: string;
  hasChoices: boolean;
  progressPct: number;
  savedAt: number;
  state: {
    currentNodeId: string;
    inventory: ItemId[];
    inspectedSpotIds?: string[];
    flags: string[];
    unlockedCharacterIds: CharacterId[];
    revealedAnna: boolean;
    choicesMadeCount: number;
    toneStats?: ToneStats;
    showStatHints?: boolean;
    backlog: BacklogEntry[];
    historyStack: HistorySnapshot[];
    updatedAt: number;
  };
}


