import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Backpack,
  Bookmark,
  BookText,
  FastForward,
  Home,
  Menu,
  RotateCcw,
  SlidersHorizontal,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { AudioSettingsModal } from './components/AudioSettingsModal';
import { BacklogModal } from './components/BacklogModal';
import { ChapterEndScreen } from './components/ChapterEndScreen';
import { CharacterStage } from './components/CharacterStage';
import { CodexModal } from './components/CodexModal';
import { DialogueFrame } from './components/DialogueFrame';
import { HintsChoiceOverlay } from './components/HintsChoiceOverlay';
import { InventoryModal } from './components/InventoryModal';
import { PortalTransitionOverlay } from './components/PortalTransitionOverlay';
import { SaveLoadModal } from './components/SaveLoadModal';
import { StageBackdrop } from './components/StageBackdrop';
import { StatIcon } from './components/StatIcon';
import { TitleScreen } from './components/TitleScreen';
import { CHARACTERS } from './data/characters';
import { CHAPTER_1_NODES, CHAPTER_1_START_NODE } from './data/chapter1';
import { ITEMS } from './data/items';
import { STAT_META } from './data/stats';
import {
  BacklogEntry,
  CharacterId,
  ChoiceTone,
  ConditionalBranch,
  HistorySnapshot,
  ItemId,
  ManualSaveSlot,
  SceneHotspot,
  StoryChoice,
  StoryNode,
  ToneStats,
  UserPreferences,
} from './types/novel';
import {
  clearProgressAuto,
  deleteManualSlot,
  loadManualSaveSlots,
  loadProgressAuto,
  loadUserPreferences,
  saveManualSlot,
  saveProgressAuto,
  saveUserPreferences,
} from './utils/saveStore';
import { soundEngine } from './utils/sound';

const DEFAULT_PREFERENCES: UserPreferences = {
  soundEnabled: true,
  musicVolume: 0.72,
  ambienceVolume: 0.8,
  sfxVolume: 0.85,
  textSpeed: 'normal',
};

const DEFAULT_TONE_STATS: ToneStats = {
  bold: 0,
  caring: 0,
  calm: 0,
};

type ScreenMode = 'TITLE' | 'PLAYING' | 'CHAPTER_END';

const PROGRESS_STAGES: string[][] = [
  ['n01_arrival'],
  ['n02_house_look'],
  ['n03_mama_sigh'],
  ['n04_papa_bags'],
  ['n04b_mama_key_request'],
  ['n05_search_porch'],
  ['n06a_ask_mama', 'n06b_watch_sharik'],
  ['n07_sharik_barking'],
  ['n08_well_first_sight'],
  ['n08b_well_detail'],
  ['n08c_well_rose_clue'],
  ['n09_vadim_runs'],
  ['n10_ksyusha_well_answer'],
  ['n10b_sharik_reluctant'],
  ['n11_evening_transition'],
  ['n12_old_photos'],
  ['n12c_locked_box'],
  ['n12d_missing_key', 'n12d_porch_key_search', 'n12d_key_left_behind'],
  ['n12e_box_opened'],
  ['n12f_mama_enters_box'],
  ['n12g_mama_locket_shock', 'n12h_locket_hidden'],
  ['n13_parents_sleep'],
  ['n14_vadim_comes'],
  ['n15_vadim_whispers'],
  ['n16_vadim_pleads'],
  ['n17_ksyusha_worry'],
  ['n18a_promise', 'n18b_strict', 'n18c_vadim_porch'],
  ['n18d_search_room'],
  ['n19_midnight_prep'],
  ['n20_well_night_view'],
  ['n21_sharik_warning', 'n21b_vadim_sneaks'],
  ['n22_well_investigate_choice', 'n22a_flashlight_seal', 'n22b_need_flashlight'],
  ['n23_pulled_in', 'n23a_sharik_stays', 'n23a_sharik_falls'],
  ['n23b_portal_abyss'],
  ['n24_wake_up', 'n24b_sharik_wakes_ksyusha', 'n24c_bruised_landing'],
  ['n25_confusion'],
  ['n26_red_grass'],
  ['n27_vampire_realization', 'n27b_mist_rift', 'n27c_sharik_saves_mist', 'n27_bad_end_lost'],
  ['n28b_search_valley', 'n28_sharik_scent'],
  ['n28_walk_castle', 'n28d_locked_door'],
  ['n29a_secret_gallery', 'n29b_alarm_entrance', 'n29_enter_castle'],
  ['n30_see_queen'],
  ['n31_queen_speaks', 'n31b_queen_strict'],
  ['n32_ksyusha_fear', 'n32b_locket_reaction', 'n32c_flee_attempt', 'n32d_flashlight_escape_try', 'n32_bad_end_tower'],
  ['n33_queen_notices', 'n33a_queen_bold_reaction'],
  ['n34_anna_shock'],
  ['n35_ksyusha_name'],
  ['n42_reveal_anna'],
  ['n43_ksyusha_disbelief'],
  ['n44_anna_explains_world'],
  ['n44b_anna_about_mama', 'n44c_anna_reacts_mama_locket'],
  ['n45_ask_vasily'],
  ['n46_memory_shift'],
  ['n47_vasily_sacrifice'],
  ['n48_saving_mama'],
  ['n49_return_to_hall'],
  ['n50a_heir_path', 'n50a_sharik_echo', 'n50b_hunter_path', 'n50b_gallery_clue', 'n50c_home_path', 'n50c_vadim_danger'],
  ['n51a_ending_heir', 'n51b_ending_hunter', 'n51c_ending_home'],
];

const NODE_PROGRESS_MAP: Record<string, number> = (() => {
  const map: Record<string, number> = {};
  PROGRESS_STAGES.forEach((stageIds, idx) => {
    const pct = Math.round(((idx + 1) / PROGRESS_STAGES.length) * 100);
    stageIds.forEach((id) => {
      map[id] = pct;
    });
  });
  return map;
})();

function matchesBranchCondition(
  branch: ConditionalBranch,
  flags: string[],
  inventory: ItemId[],
  toneStats: ToneStats
): boolean {
  if (branch.requiresFlag && !flags.includes(branch.requiresFlag)) return false;
  if (branch.excludesFlag && flags.includes(branch.excludesFlag)) return false;
  if (
    branch.requiresAllFlags &&
    !branch.requiresAllFlags.every((f) => flags.includes(f))
  ) {
    return false;
  }
  if (
    branch.requiresAnyFlag &&
    !branch.requiresAnyFlag.some((f) => flags.includes(f))
  ) {
    return false;
  }
  if (branch.requiresItemId && !inventory.includes(branch.requiresItemId)) {
    return false;
  }
  if (branch.excludesItemId && inventory.includes(branch.excludesItemId)) {
    return false;
  }
  if (typeof branch.minBold === 'number' && toneStats.bold < branch.minBold) {
    return false;
  }
  if (
    typeof branch.minCaring === 'number' &&
    toneStats.caring < branch.minCaring
  ) {
    return false;
  }
  if (typeof branch.minCalm === 'number' && toneStats.calm < branch.minCalm) {
    return false;
  }
  return true;
}

function resolveNextNodeId(
  node: StoryNode,
  flags: string[],
  inventory: ItemId[],
  toneStats: ToneStats
): string | undefined {
  if (node.conditionalNextNodes && node.conditionalNextNodes.length > 0) {
    for (const branch of node.conditionalNextNodes) {
      if (matchesBranchCondition(branch, flags, inventory, toneStats)) {
        return branch.nextNodeId;
      }
    }
  }
  if (
    node.checkItemId &&
    node.missingItemNodeId &&
    !inventory.includes(node.checkItemId)
  ) {
    return node.missingItemNodeId;
  }
  return node.nextNodeId;
}

export default function App() {
  const [screen, setScreen] = useState<ScreenMode>('TITLE');
  const [currentNodeId, setCurrentNodeId] = useState<string>(CHAPTER_1_START_NODE);
  const [inventory, setInventory] = useState<ItemId[]>([]);
  const [inspectedSpotIds, setInspectedSpotIds] = useState<string[]>([]);
  const [flags, setFlags] = useState<string[]>([]);
  const [toneStats, setToneStats] = useState<ToneStats>(DEFAULT_TONE_STATS);
  const [unlockedCharacterIds, setUnlockedCharacterIds] = useState<CharacterId[]>([
    'ksyusha',
    'mama',
    'papa',
    'vadim',
    'sharik',
  ]);
  const [revealedAnna, setRevealedAnna] = useState<boolean>(false);
  const [choicesMadeCount, setChoicesMadeCount] = useState<number>(0);
  const [backlog, setBacklog] = useState<BacklogEntry[]>([]);
  const [historyStack, setHistoryStack] = useState<HistorySnapshot[]>([]);

  const [hasSavedProgress, setHasSavedProgress] = useState<boolean>(false);
  const [manualSaveSlots, setManualSaveSlots] = useState<
    Record<number, ManualSaveSlot>
  >({});
  const [isHydrated, setIsHydrated] = useState<boolean>(false);

  const [isCodexOpen, setIsCodexOpen] = useState(false);
  const [isBacklogOpen, setIsBacklogOpen] = useState(false);
  const [isInventoryOpen, setIsInventoryOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isSavesOpen, setIsSavesOpen] = useState(false);
  const [isRestartConfirmOpen, setIsRestartConfirmOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [preferences, setPreferences] = useState<UserPreferences>(
    DEFAULT_PREFERENCES
  );
  const [isFastForwarding, setIsFastForwarding] = useState(false);
  const [isPortalTransitionActive, setIsPortalTransitionActive] = useState(false);
  const [recentFoundMessage, setRecentFoundMessage] = useState<string | null>(null);
  const [showStatHints, setShowStatHints] = useState<boolean>(true);
  const [needsHintsChoice, setNeedsHintsChoice] = useState<boolean>(false);
  const [recentStatGain, setRecentStatGain] = useState<{
    tone: ChoiceTone;
    value: number;
  } | null>(null);

  const currentNode =
    CHAPTER_1_NODES[currentNodeId] || CHAPTER_1_NODES[CHAPTER_1_START_NODE];

  const hasUnfoundHotspots = useMemo(
    () =>
      Boolean(
        currentNode.searchHotspots?.some(
          (hotspot) =>
            hotspot.givesItemId && !inventory.includes(hotspot.givesItemId)
        )
      ),
    [currentNode, inventory]
  );

  const resolvedNextId = useMemo(
    () => resolveNextNodeId(currentNode, flags, inventory, toneStats),
    [currentNode, flags, inventory, toneStats]
  );

  const canFastForward = Boolean(
    !currentNode.isChapterEnd &&
      resolvedNextId &&
      (!currentNode.choices || currentNode.choices.length === 0) &&
      !hasUnfoundHotspots
  );

  // Hydrate saved state, manual save slots, and audio preferences from IndexedDB on mount
  useEffect(() => {
    let active = true;
    Promise.all([
      loadProgressAuto(),
      loadUserPreferences(),
      loadManualSaveSlots(),
    ]).then(([saved, savedPrefs, savedSlots]) => {
      if (!active) return;
      if (saved && saved.currentNodeId && CHAPTER_1_NODES[saved.currentNodeId]) {
        setCurrentNodeId(saved.currentNodeId);
        setInventory(saved.inventory || []);
        setInspectedSpotIds(saved.inspectedSpotIds || []);
        setFlags(saved.flags || []);
        setToneStats({
          ...DEFAULT_TONE_STATS,
          ...(saved.toneStats || {}),
        });
        setShowStatHints(
          typeof saved.showStatHints === 'boolean' ? saved.showStatHints : true
        );
        setUnlockedCharacterIds(
          saved.unlockedCharacterIds || [
            'ksyusha',
            'mama',
            'papa',
            'vadim',
            'sharik',
          ]
        );
        setRevealedAnna(Boolean(saved.revealedAnna));
        setChoicesMadeCount(saved.choicesMadeCount || 0);
        setBacklog(saved.backlog || []);
        setHistoryStack(saved.historyStack || []);
        setHasSavedProgress(true);
      }

      if (savedSlots) {
        setManualSaveSlots(savedSlots);
      }

      if (savedPrefs) {
        const merged: UserPreferences = {
          ...DEFAULT_PREFERENCES,
          ...savedPrefs,
        };
        setPreferences(merged);
        soundEngine.setVolumes({
          musicVolume: merged.musicVolume,
          ambienceVolume: merged.ambienceVolume,
          sfxVolume: merged.sfxVolume,
        });
        soundEngine.setEnabled(merged.soundEnabled);
      } else {
        soundEngine.setVolumes({
          musicVolume: DEFAULT_PREFERENCES.musicVolume,
          ambienceVolume: DEFAULT_PREFERENCES.ambienceVolume,
          sfxVolume: DEFAULT_PREFERENCES.sfxVolume,
        });
      }
      setIsHydrated(true);
    });
    return () => {
      active = false;
    };
  }, []);

  // Clear recent found toast after 3.5 seconds
  useEffect(() => {
    if (!recentFoundMessage) return;
    const t = window.setTimeout(() => setRecentFoundMessage(null), 3500);
    return () => window.clearTimeout(t);
  }, [recentFoundMessage]);

  // Clear +1 stat toast after 2.6 seconds
  useEffect(() => {
    if (!recentStatGain) return;
    const t = window.setTimeout(() => setRecentStatGain(null), 2600);
    return () => window.clearTimeout(t);
  }, [recentStatGain]);

  // Play realistic environmental sounds matching the current scene
  useEffect(() => {
    if (screen === 'PLAYING') {
      soundEngine.startSceneAmbience(currentNode.scene);
    } else {
      soundEngine.stopAmbience(true);
    }
    return () => {
      if (screen !== 'PLAYING') {
        soundEngine.stopAmbience(true);
      }
    };
  }, [screen, currentNode.scene]);

  // Sync root atmosphere attribute for dual-world thematic cursors
  useEffect(() => {
    const activeAtmosphere =
      screen === 'PLAYING' ? currentNode.atmosphere : 'mystic';
    document.documentElement.dataset.atmosphere = activeAtmosphere;
  }, [screen, currentNode.atmosphere]);

  const persistSnapshot = useCallback(
    (snapshot: {
      nextNodeId: string;
      nextInventory: ItemId[];
      nextInspectedSpots: string[];
      nextFlags: string[];
      nextToneStats: ToneStats;
      nextShowStatHints?: boolean;
      nextUnlocked: CharacterId[];
      nextRevealedAnna: boolean;
      nextChoicesCount: number;
      nextBacklog: BacklogEntry[];
      nextHistory: HistorySnapshot[];
    }) => {
      setHasSavedProgress(true);
      saveProgressAuto({
        currentNodeId: snapshot.nextNodeId,
        inventory: snapshot.nextInventory,
        inspectedSpotIds: snapshot.nextInspectedSpots,
        flags: snapshot.nextFlags,
        toneStats: snapshot.nextToneStats,
        showStatHints:
          typeof snapshot.nextShowStatHints === 'boolean'
            ? snapshot.nextShowStatHints
            : showStatHints,
        unlockedCharacterIds: snapshot.nextUnlocked,
        revealedAnna: snapshot.nextRevealedAnna,
        choicesMadeCount: snapshot.nextChoicesCount,
        backlog: snapshot.nextBacklog.slice(-100),
        historyStack: snapshot.nextHistory.slice(-60),
        updatedAt: Date.now(),
      });
    },
    [showStatHints]
  );

  const resolveSpeakerLabel = useCallback(
    (nodeId: string, annaRevealedState: boolean): string => {
      const node = CHAPTER_1_NODES[nodeId];
      if (!node) return 'Ксюша';
      if (!node.speakerId) return 'Ксюша мысли';
      if (node.speakerAlias) return node.speakerAlias;
      if (node.speakerId === 'anna') {
        return annaRevealedState ? 'Бабушка Анна' : 'Королева вампиров';
      }
      return CHARACTERS[node.speakerId].name;
    },
    []
  );

  const transitionToNode = useCallback(
    (
      nextId: string,
      chosenText?: string,
      flag?: string,
      isFastForwardStep = false,
      choiceTone?: ChoiceTone
    ) => {
      const prevNode = CHAPTER_1_NODES[currentNodeId];
      const nextNode = CHAPTER_1_NODES[nextId];
      if (!nextNode) return;

      const snapshotBeforeMove: HistorySnapshot = {
        nodeId: currentNodeId,
        inventory: [...inventory],
        inspectedSpotIds: [...inspectedSpotIds],
        unlockedCharacterIds: [...unlockedCharacterIds],
        revealedAnna,
        choicesMadeCount,
        flags: [...flags],
        toneStats: { ...toneStats },
        showStatHints,
      };

      const nextHistory = [...historyStack, snapshotBeforeMove];
      const nextBacklog: BacklogEntry[] = [
        ...backlog,
        {
          nodeId: prevNode.id,
          speakerLabel: resolveSpeakerLabel(prevNode.id, revealedAnna),
          text: prevNode.text,
          atmosphere: prevNode.atmosphere,
          chosenText,
        },
      ];

      const nextInventory = [...inventory];
      let grantedNewItem: ItemId | null = null;
      if (nextNode.grantsItemId && !nextInventory.includes(nextNode.grantsItemId)) {
        nextInventory.push(nextNode.grantsItemId);
        grantedNewItem = nextNode.grantsItemId;
      }

      const unlockedSet = new Set<CharacterId>(unlockedCharacterIds);
      nextNode.unlocksCharacterIds?.forEach((id) => unlockedSet.add(id));
      const nextUnlocked = Array.from(unlockedSet);

      const nextRevealedAnna = revealedAnna || nextId === 'n42_reveal_anna';

      const flagSet = new Set<string>(flags);
      if (flag) flagSet.add(flag);
      nextNode.setsFlags?.forEach((f) => flagSet.add(f));
      const nextFlags = Array.from(flagSet);

      const nextToneStats: ToneStats = { ...toneStats };
      if (choiceTone) {
        nextToneStats[choiceTone] = (nextToneStats[choiceTone] || 0) + 1;
      }

      const nextChoicesCount = chosenText ? choicesMadeCount + 1 : choicesMadeCount;

      if (grantedNewItem) {
        soundEngine.playItemSound(grantedNewItem);
      } else if (nextId === 'n23b_portal_abyss' && !isFastForwardStep) {
        soundEngine.playPortalTransition();
      } else if (prevNode.atmosphere !== nextNode.atmosphere) {
        soundEngine.playAtmosphereShift(nextNode.atmosphere);
      } else if (chosenText) {
        soundEngine.playChoice(nextNode.atmosphere);
      } else if (!isFastForwardStep) {
        soundEngine.playAdvance(nextNode.atmosphere);
      }

      setHistoryStack(nextHistory);
      setBacklog(nextBacklog);
      setInventory(nextInventory);
      setUnlockedCharacterIds(nextUnlocked);
      setRevealedAnna(nextRevealedAnna);
      setFlags(nextFlags);
      setToneStats(nextToneStats);
      setChoicesMadeCount(nextChoicesCount);
      setCurrentNodeId(nextId);
      setRecentFoundMessage(
        grantedNewItem
          ? `Получен предмет: ${ITEMS[grantedNewItem].name}`
          : null
      );
      if (choiceTone && !isFastForwardStep) {
        setRecentStatGain({
          tone: choiceTone,
          value: nextToneStats[choiceTone],
        });
      }

      persistSnapshot({
        nextNodeId: nextId,
        nextInventory,
        nextInspectedSpots: inspectedSpotIds,
        nextFlags,
        nextToneStats,
        nextUnlocked,
        nextRevealedAnna,
        nextChoicesCount,
        nextBacklog,
        nextHistory,
      });
    },
    [
      currentNodeId,
      inventory,
      inspectedSpotIds,
      unlockedCharacterIds,
      revealedAnna,
      choicesMadeCount,
      flags,
      toneStats,
      showStatHints,
      historyStack,
      backlog,
      resolveSpeakerLabel,
      persistSnapshot,
    ]
  );

  const handleGoBack = useCallback(() => {
    setIsFastForwarding(false);
    setIsPortalTransitionActive(false);
    if (historyStack.length === 0) return;
    const prev = historyStack[historyStack.length - 1];
    const nextHistory = historyStack.slice(0, -1);
    const nextBacklog = backlog.slice(0, -1);
    const prevToneStats: ToneStats = {
      ...DEFAULT_TONE_STATS,
      ...(prev.toneStats || {}),
    };

    soundEngine.playAdvance(
      CHAPTER_1_NODES[prev.nodeId]?.atmosphere || 'calm'
    );

    setHistoryStack(nextHistory);
    setBacklog(nextBacklog);
    setCurrentNodeId(prev.nodeId);
    setInventory(prev.inventory);
    setInspectedSpotIds(prev.inspectedSpotIds || []);
    setUnlockedCharacterIds(prev.unlockedCharacterIds);
    setRevealedAnna(prev.revealedAnna);
    setChoicesMadeCount(prev.choicesMadeCount);
    setFlags(prev.flags);
    setToneStats(prevToneStats);
    setRecentFoundMessage(null);
    setRecentStatGain(null);

    persistSnapshot({
      nextNodeId: prev.nodeId,
      nextInventory: prev.inventory,
      nextInspectedSpots: prev.inspectedSpotIds || [],
      nextFlags: prev.flags,
      nextToneStats: prevToneStats,
      nextUnlocked: prev.unlockedCharacterIds,
      nextRevealedAnna: prev.revealedAnna,
      nextChoicesCount: prev.choicesMadeCount,
      nextBacklog,
      nextHistory,
    });
  }, [historyStack, backlog, persistSnapshot]);

  // Rewind from an early bad ending back to the last decision node
  const handleRewindFromEnding = useCallback(() => {
    if (historyStack.length === 0) return;
    let targetIdx = historyStack.length - 1;
    for (let i = historyStack.length - 1; i >= 0; i--) {
      const snapNode = CHAPTER_1_NODES[historyStack[i].nodeId];
      if (snapNode?.choices && snapNode.choices.length > 0) {
        targetIdx = i;
        break;
      }
    }

    const target = historyStack[targetIdx];
    const nextHistory = historyStack.slice(0, targetIdx);
    const nextBacklog = backlog.slice(0, targetIdx);
    const targetToneStats: ToneStats = {
      ...DEFAULT_TONE_STATS,
      ...(target.toneStats || {}),
    };

    setIsFastForwarding(false);
    setIsPortalTransitionActive(false);
    setHistoryStack(nextHistory);
    setBacklog(nextBacklog);
    setCurrentNodeId(target.nodeId);
    setInventory(target.inventory);
    setInspectedSpotIds(target.inspectedSpotIds || []);
    setUnlockedCharacterIds(target.unlockedCharacterIds);
    setRevealedAnna(target.revealedAnna);
    setChoicesMadeCount(target.choicesMadeCount);
    setFlags(target.flags);
    setToneStats(targetToneStats);
    setRecentFoundMessage(null);
    setRecentStatGain(null);

    const loadedNode = CHAPTER_1_NODES[target.nodeId];
    soundEngine.playChoice(loadedNode?.atmosphere || 'mystic');
    if (loadedNode) {
      soundEngine.startSceneAmbience(loadedNode.scene);
    }
    setScreen('PLAYING');

    persistSnapshot({
      nextNodeId: target.nodeId,
      nextInventory: target.inventory,
      nextInspectedSpots: target.inspectedSpotIds || [],
      nextFlags: target.flags,
      nextToneStats: targetToneStats,
      nextUnlocked: target.unlockedCharacterIds,
      nextRevealedAnna: target.revealedAnna,
      nextChoicesCount: target.choicesMadeCount,
      nextBacklog,
      nextHistory,
    });
  }, [historyStack, backlog, persistSnapshot]);

  const handleInspectHotspot = useCallback(
    (hotspot: SceneHotspot) => {
      if (hotspot.givesItemId) {
        if (inventory.includes(hotspot.givesItemId)) return;
        const nextInventory = [...inventory, hotspot.givesItemId];
        const nextInspectedSpots = inspectedSpotIds.includes(hotspot.id)
          ? inspectedSpotIds
          : [...inspectedSpotIds, hotspot.id];
        setInventory(nextInventory);
        setInspectedSpotIds(nextInspectedSpots);
        setRecentFoundMessage(
          hotspot.foundMessage || `Найден предмет: ${ITEMS[hotspot.givesItemId].name}`
        );
        soundEngine.playItemSound(hotspot.givesItemId);

        persistSnapshot({
          nextNodeId: currentNodeId,
          nextInventory,
          nextInspectedSpots,
          nextFlags: flags,
          nextToneStats: toneStats,
          nextUnlocked: unlockedCharacterIds,
          nextRevealedAnna: revealedAnna,
          nextChoicesCount: choicesMadeCount,
          nextBacklog: backlog,
          nextHistory: historyStack,
        });
        return;
      }

      if (inspectedSpotIds.includes(hotspot.id)) return;
      const nextInspectedSpots = [...inspectedSpotIds, hotspot.id];
      setInspectedSpotIds(nextInspectedSpots);
      setRecentFoundMessage(
        hotspot.emptyMessage || 'Здесь ничего нужного не оказалось.'
      );
      soundEngine.playAdvance(currentNode.atmosphere);

      persistSnapshot({
        nextNodeId: currentNodeId,
        nextInventory: inventory,
        nextInspectedSpots,
        nextFlags: flags,
        nextToneStats: toneStats,
        nextUnlocked: unlockedCharacterIds,
        nextRevealedAnna: revealedAnna,
        nextChoicesCount: choicesMadeCount,
        nextBacklog: backlog,
        nextHistory: historyStack,
      });
    },
    [
      inventory,
      inspectedSpotIds,
      currentNodeId,
      currentNode.atmosphere,
      flags,
      toneStats,
      unlockedCharacterIds,
      revealedAnna,
      choicesMadeCount,
      backlog,
      historyStack,
      persistSnapshot,
    ]
  );

  const handleAdvance = useCallback(() => {
    if (
      needsHintsChoice ||
      isCodexOpen ||
      isBacklogOpen ||
      isInventoryOpen ||
      isSettingsOpen ||
      isSavesOpen ||
      isRestartConfirmOpen ||
      isPortalTransitionActive
    ) {
      return;
    }

    if (isFastForwarding) {
      setIsFastForwarding(false);
      return;
    }

    if (currentNode.isChapterEnd) {
      soundEngine.playChoice('mystic');
      setScreen('CHAPTER_END');
      return;
    }

    const nextId = resolveNextNodeId(currentNode, flags, inventory, toneStats);

    if (currentNode.id === 'n23b_portal_abyss' && nextId === 'n24_wake_up') {
      soundEngine.playPortalTransition();
      setIsPortalTransitionActive(true);
      return;
    }

    if (nextId) {
      transitionToNode(nextId);
    }
  }, [
    currentNode,
    flags,
    inventory,
    toneStats,
    needsHintsChoice,
    isCodexOpen,
    isBacklogOpen,
    isInventoryOpen,
    isSettingsOpen,
    isSavesOpen,
    isRestartConfirmOpen,
    isPortalTransitionActive,
    isFastForwarding,
    transitionToNode,
  ]);

  const handlePortalMidpoint = useCallback(() => {
    if (currentNodeId === 'n23b_portal_abyss') {
      transitionToNode('n24_wake_up', undefined, undefined, true);
    }
  }, [currentNodeId, transitionToNode]);

  const handlePortalComplete = useCallback(() => {
    setIsPortalTransitionActive(false);
  }, []);

  const handleSelectChoice = useCallback(
    (choice: StoryChoice) => {
      setIsFastForwarding(false);
      if (
        choice.missingItemNextNodeId &&
        choice.requiresItemId &&
        !inventory.includes(choice.requiresItemId)
      ) {
        transitionToNode(
          choice.missingItemNextNodeId,
          choice.text,
          choice.flag,
          false,
          choice.tone
        );
        return;
      }
      if (choice.requiresItemId && inventory.includes(choice.requiresItemId)) {
        soundEngine.playItemSound(choice.requiresItemId);
      }
      transitionToNode(
        choice.nextNodeId,
        choice.text,
        choice.flag,
        false,
        choice.tone
      );
    },
    [inventory, transitionToNode]
  );

  const handleStartNew = useCallback(() => {
    const startNode = CHAPTER_1_NODES[CHAPTER_1_START_NODE];
    const startUnlocked = startNode.unlocksCharacterIds || [
      'ksyusha',
      'mama',
      'papa',
      'vadim',
      'sharik',
    ];

    setIsFastForwarding(false);
    setIsPortalTransitionActive(false);
    setCurrentNodeId(CHAPTER_1_START_NODE);
    setInventory([]);
    setInspectedSpotIds([]);
    setFlags([]);
    setToneStats(DEFAULT_TONE_STATS);
    setUnlockedCharacterIds(startUnlocked);
    setRevealedAnna(false);
    setChoicesMadeCount(0);
    setBacklog([]);
    setHistoryStack([]);
    setRecentFoundMessage(null);
    setRecentStatGain(null);
    setNeedsHintsChoice(true);
    setHasSavedProgress(true);

    clearProgressAuto().then(() => {
      saveProgressAuto({
        currentNodeId: CHAPTER_1_START_NODE,
        inventory: [],
        inspectedSpotIds: [],
        flags: [],
        toneStats: DEFAULT_TONE_STATS,
        showStatHints,
        unlockedCharacterIds: startUnlocked,
        revealedAnna: false,
        choicesMadeCount: 0,
        backlog: [],
        historyStack: [],
        updatedAt: Date.now(),
      });
    });

    soundEngine.playChoice('calm');
    soundEngine.startSceneAmbience(startNode.scene);
    setScreen('PLAYING');
  }, [showStatHints]);

  const handleConfirmHintsMode = useCallback(
    (enabled: boolean) => {
      const startNode = CHAPTER_1_NODES[CHAPTER_1_START_NODE];
      const startUnlocked = startNode.unlocksCharacterIds || [
        'ksyusha',
        'mama',
        'papa',
        'vadim',
        'sharik',
      ];
      setShowStatHints(enabled);
      setNeedsHintsChoice(false);
      soundEngine.playChoice('calm');
      saveProgressAuto({
        currentNodeId: CHAPTER_1_START_NODE,
        inventory: [],
        inspectedSpotIds: [],
        flags: [],
        toneStats: DEFAULT_TONE_STATS,
        showStatHints: enabled,
        unlockedCharacterIds: startUnlocked,
        revealedAnna: false,
        choicesMadeCount: 0,
        backlog: [],
        historyStack: [],
        updatedAt: Date.now(),
      });
    },
    []
  );

  const handleToggleStatHints = useCallback(
    (enabled: boolean) => {
      setShowStatHints(enabled);
      if (hasSavedProgress || screen !== 'TITLE') {
        persistSnapshot({
          nextNodeId: currentNodeId,
          nextInventory: inventory,
          nextInspectedSpots: inspectedSpotIds,
          nextFlags: flags,
          nextToneStats: toneStats,
          nextShowStatHints: enabled,
          nextUnlocked: unlockedCharacterIds,
          nextRevealedAnna: revealedAnna,
          nextChoicesCount: choicesMadeCount,
          nextBacklog: backlog,
          nextHistory: historyStack,
        });
      }
    },
    [
      hasSavedProgress,
      screen,
      currentNodeId,
      inventory,
      inspectedSpotIds,
      flags,
      toneStats,
      unlockedCharacterIds,
      revealedAnna,
      choicesMadeCount,
      backlog,
      historyStack,
      persistSnapshot,
    ]
  );

  const handleContinue = useCallback(() => {
    setIsFastForwarding(false);
    setIsPortalTransitionActive(false);
    setNeedsHintsChoice(false);
    soundEngine.playChoice(currentNode.atmosphere);
    soundEngine.startSceneAmbience(currentNode.scene);
    setScreen('PLAYING');
  }, [currentNode.atmosphere, currentNode.scene]);

  const handleUpdatePreferences = useCallback(
    (patch: Partial<UserPreferences>) => {
      setPreferences((prev) => {
        const next: UserPreferences = { ...prev, ...patch };
        if (typeof patch.soundEnabled === 'boolean') {
          soundEngine.setEnabled(patch.soundEnabled);
        }
        if (
          typeof patch.musicVolume === 'number' ||
          typeof patch.ambienceVolume === 'number' ||
          typeof patch.sfxVolume === 'number'
        ) {
          soundEngine.setVolumes({
            musicVolume: next.musicVolume,
            ambienceVolume: next.ambienceVolume,
            sfxVolume: next.sfxVolume,
          });
        }
        saveUserPreferences(next);
        return next;
      });
    },
    []
  );

  const handleResetPreferences = useCallback(() => {
    setPreferences(DEFAULT_PREFERENCES);
    soundEngine.setVolumes({
      musicVolume: DEFAULT_PREFERENCES.musicVolume,
      ambienceVolume: DEFAULT_PREFERENCES.ambienceVolume,
      sfxVolume: DEFAULT_PREFERENCES.sfxVolume,
    });
    soundEngine.setEnabled(DEFAULT_PREFERENCES.soundEnabled);
    saveUserPreferences(DEFAULT_PREFERENCES);
  }, []);

  const handleToggleSound = () => {
    handleUpdatePreferences({ soundEnabled: !preferences.soundEnabled });
  };

  // Progress calculation covering all branch and main nodes
  const progressPct = useMemo(
    () => NODE_PROGRESS_MAP[currentNodeId] ?? 50,
    [currentNodeId]
  );

  const handleSaveToSlot = useCallback(
    (slotId: number) => {
      const now = Date.now();
      const slot: ManualSaveSlot = {
        slotId,
        actTitle: currentNode.actTitle,
        locationLabel: currentNode.locationLabel,
        scene: currentNode.scene,
        atmosphere: currentNode.atmosphere,
        speakerLabel: resolveSpeakerLabel(currentNodeId, revealedAnna),
        textPreview: currentNode.text,
        hasChoices: Boolean(currentNode.choices && currentNode.choices.length > 0),
        progressPct,
        savedAt: now,
        state: {
          currentNodeId,
          inventory: [...inventory],
          inspectedSpotIds: [...inspectedSpotIds],
          flags: [...flags],
          toneStats: { ...toneStats },
          showStatHints,
          unlockedCharacterIds: [...unlockedCharacterIds],
          revealedAnna,
          choicesMadeCount,
          backlog: backlog.slice(-100),
          historyStack: historyStack.slice(-60),
          updatedAt: now,
        },
      };

      soundEngine.playChoice(currentNode.atmosphere);
      setManualSaveSlots((prev) => ({ ...prev, [slotId]: slot }));
      saveManualSlot(slot).then((updated) => setManualSaveSlots(updated));
    },
    [
      currentNode,
      currentNodeId,
      inventory,
      inspectedSpotIds,
      flags,
      toneStats,
      showStatHints,
      unlockedCharacterIds,
      revealedAnna,
      choicesMadeCount,
      backlog,
      historyStack,
      progressPct,
      resolveSpeakerLabel,
    ]
  );

  const handleLoadFromSlot = useCallback((slot: ManualSaveSlot) => {
    const saved = slot.state;
    const loadedNode = CHAPTER_1_NODES[saved.currentNodeId];
    if (!loadedNode) return;

    setIsFastForwarding(false);
    setIsPortalTransitionActive(false);
    setNeedsHintsChoice(false);
    setRecentFoundMessage(null);
    setRecentStatGain(null);

    const nextToneStats: ToneStats = {
      ...DEFAULT_TONE_STATS,
      ...(saved.toneStats || {}),
    };
    const nextShowHints =
      typeof saved.showStatHints === 'boolean'
        ? saved.showStatHints
        : showStatHints;

    setCurrentNodeId(saved.currentNodeId);
    setInventory(saved.inventory || []);
    setInspectedSpotIds(saved.inspectedSpotIds || []);
    setFlags(saved.flags || []);
    setToneStats(nextToneStats);
    setShowStatHints(nextShowHints);
    setUnlockedCharacterIds(
      saved.unlockedCharacterIds || [
        'ksyusha',
        'mama',
        'papa',
        'vadim',
        'sharik',
      ]
    );
    setRevealedAnna(Boolean(saved.revealedAnna));
    setChoicesMadeCount(saved.choicesMadeCount || 0);
    setBacklog(saved.backlog || []);
    setHistoryStack(saved.historyStack || []);
    setHasSavedProgress(true);
    saveProgressAuto({
      ...saved,
      toneStats: nextToneStats,
      showStatHints: nextShowHints,
      updatedAt: Date.now(),
    });

    setIsSavesOpen(false);
    soundEngine.playChoice(loadedNode.atmosphere);
    soundEngine.startSceneAmbience(loadedNode.scene);
    setScreen('PLAYING');
  }, [showStatHints]);

  const handleDeleteSaveSlot = useCallback((slotId: number) => {
    setManualSaveSlots((prev) => {
      const next = { ...prev };
      delete next[slotId];
      return next;
    });
    deleteManualSlot(slotId).then((updated) => setManualSaveSlots(updated));
  }, []);

  // Fast-forward dialogue loop: automatically stops at choices, unsearched hotspots, portal, modals, or chapter end
  useEffect(() => {
    if (!isFastForwarding) return;

    if (
      screen !== 'PLAYING' ||
      isCodexOpen ||
      isBacklogOpen ||
      isInventoryOpen ||
      isSettingsOpen ||
      isSavesOpen ||
      isRestartConfirmOpen ||
      !canFastForward ||
      !resolvedNextId
    ) {
      setIsFastForwarding(false);
      return;
    }

    const timer = window.setTimeout(() => {
      transitionToNode(resolvedNextId, undefined, undefined, true);
    }, 115);

    return () => window.clearTimeout(timer);
  }, [
    isFastForwarding,
    screen,
    isCodexOpen,
    isBacklogOpen,
    isInventoryOpen,
    isSettingsOpen,
    isSavesOpen,
    isRestartConfirmOpen,
    canFastForward,
    resolvedNextId,
    transitionToNode,
  ]);

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isFastForwarding) setIsFastForwarding(false);
        if (isCodexOpen) setIsCodexOpen(false);
        if (isBacklogOpen) setIsBacklogOpen(false);
        if (isInventoryOpen) setIsInventoryOpen(false);
        if (isSettingsOpen) setIsSettingsOpen(false);
        if (isSavesOpen) setIsSavesOpen(false);
        if (isRestartConfirmOpen) setIsRestartConfirmOpen(false);
        if (isMobileMenuOpen) setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    isFastForwarding,
    isCodexOpen,
    isBacklogOpen,
    isInventoryOpen,
    isSettingsOpen,
    isSavesOpen,
    isRestartConfirmOpen,
    isMobileMenuOpen,
  ]);

  if (!isHydrated) {
    return (
      <div className="min-h-screen w-full bg-[#07060b] text-[#f3efea] flex items-center justify-center text-sm text-[#a89cad]">
        Загрузка хроники…
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#07060b] text-[#f3efea] flex flex-col">
      {screen === 'TITLE' && (
        <TitleScreen
          hasSavedProgress={hasSavedProgress}
          manualSavesCount={Object.keys(manualSaveSlots).length}
          savedLocationLabel={currentNode.locationLabel}
          onStartNew={handleStartNew}
          onContinue={handleContinue}
          onOpenSaves={() => setIsSavesOpen(true)}
          onOpenCodex={() => setIsCodexOpen(true)}
          onOpenSettings={() => setIsSettingsOpen(true)}
        />
      )}

      {screen === 'PLAYING' && (
        <div className="relative h-screen supports-[height:100dvh]:h-dvh w-full overflow-hidden flex flex-col">
          <StageBackdrop
            scene={currentNode.scene}
            atmosphere={currentNode.atmosphere}
            effect={currentNode.effect}
            searchHotspots={currentNode.searchHotspots}
            inventory={inventory}
            inspectedSpotIds={inspectedSpotIds}
            hasChoices={Boolean(currentNode.choices?.length)}
            onInspectHotspot={handleInspectHotspot}
            recentFoundMessage={recentFoundMessage}
          />

          {/* Compact Single-Row Top HUD */}
          <header
            className={`vn-short-header relative z-30 shrink-0 w-full h-12 sm:h-14 px-3 sm:px-5 lg:px-6 flex items-center justify-between gap-2 sm:gap-4 border-b transition-colors duration-700 backdrop-blur-md ${
              currentNode.atmosphere === 'calm'
                ? 'bg-[#f6efe3]/86 text-[#231d16] border-[#a88d62]/30'
                : 'bg-[#0a0710]/84 text-[#f3efea] border-white/10'
            }`}
          >
            <div className="flex items-baseline gap-3 min-w-0 shrink-0">
              <span
                className="text-base sm:text-lg font-semibold whitespace-nowrap shrink-0"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Чёрная роза
              </span>
              <span
                className={`hidden xl:inline text-xs truncate max-w-[220px] ${
                  currentNode.atmosphere === 'calm'
                    ? 'text-[#6e5c45]'
                    : 'text-[#a89cad]'
                }`}
              >
                {currentNode.actTitle}
              </span>
            </div>

            <div
              className={`hidden xl:flex items-center gap-2 text-xs tabular-nums whitespace-nowrap shrink-0 ${
                currentNode.atmosphere === 'calm'
                  ? 'text-[#6e5c45]'
                  : 'text-[#b5a7b8]'
              }`}
            >
              <span>Глава 1</span>
              <span aria-hidden="true">·</span>
              <span>{progressPct}%</span>
            </div>

            <nav
              aria-label="Управление новеллой"
              className="flex items-center gap-0.5 sm:gap-1.5 shrink-0"
            >
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsInventoryOpen(true);
                }}
                aria-label={`Инвентарь (${inventory.length})`}
                className={`min-h-[38px] sm:min-h-[36px] px-2 sm:px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 ${
                  currentNode.atmosphere === 'calm'
                    ? 'hover:bg-[#e5d9c3] text-[#2d2318] focus-visible:ring-[#8c6b3b]'
                    : 'hover:bg-white/10 text-[#efe9f0] focus-visible:ring-[#d43b53]'
                }`}
              >
                <Backpack className="w-4 h-4 sm:w-3.5 sm:h-3.5 shrink-0" aria-hidden="true" />
                <span className="hidden md:inline">Инвентарь</span>
                <span className="tabular-nums opacity-80">
                  ({inventory.length})
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsCodexOpen(true);
                }}
                aria-label="Персонажи"
                className={`min-h-[38px] min-w-[38px] sm:min-h-[36px] sm:min-w-0 px-2 sm:px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 ${
                  currentNode.atmosphere === 'calm'
                    ? 'hover:bg-[#e5d9c3] text-[#2d2318] focus-visible:ring-[#8c6b3b]'
                    : 'hover:bg-white/10 text-[#efe9f0] focus-visible:ring-[#d43b53]'
                }`}
              >
                <Users className="w-4 h-4 sm:w-3.5 sm:h-3.5 shrink-0" aria-hidden="true" />
                <span className="hidden md:inline">Персонажи</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsBacklogOpen(true);
                }}
                aria-label="Журнал диалогов"
                className={`min-h-[38px] min-w-[38px] sm:min-h-[36px] sm:min-w-0 px-2 sm:px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 ${
                  currentNode.atmosphere === 'calm'
                    ? 'hover:bg-[#e5d9c3] text-[#2d2318] focus-visible:ring-[#8c6b3b]'
                    : 'hover:bg-white/10 text-[#efe9f0] focus-visible:ring-[#d43b53]'
                }`}
              >
                <BookText className="w-4 h-4 sm:w-3.5 sm:h-3.5 shrink-0" aria-hidden="true" />
                <span className="hidden md:inline">Журнал</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsSavesOpen(true);
                }}
                title="Сохранить или загрузить момент игры"
                aria-label="Сохранения"
                className={`hidden lg:inline-flex min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 ${
                  currentNode.atmosphere === 'calm'
                    ? 'hover:bg-[#e5d9c3] text-[#2d2318] focus-visible:ring-[#8c6b3b]'
                    : 'hover:bg-white/10 text-[#efe9f0] focus-visible:ring-[#d43b53]'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Сохранения</span>
              </button>

              <button
                type="button"
                disabled={!canFastForward && !isFastForwarding}
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsFastForwarding((v) => !v);
                }}
                title={
                  !canFastForward && !isFastForwarding
                    ? 'Перемотка останавливается на выборе или осмотре'
                    : isFastForwarding
                      ? 'Остановить перемотку'
                      : 'Перемотать диалоги до выбора'
                }
                aria-label={
                  isFastForwarding
                    ? 'Остановить перемотку диалогов'
                    : 'Перемотать диалоги до выбора'
                }
                aria-pressed={isFastForwarding}
                className={`min-h-[38px] min-w-[38px] sm:min-h-[36px] sm:min-w-0 px-2 sm:px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 ${
                  !canFastForward && !isFastForwarding
                    ? 'opacity-40 cursor-not-allowed'
                    : 'cursor-pointer'
                } ${
                  isFastForwarding
                    ? currentNode.atmosphere === 'calm'
                      ? 'bg-[#c9ab7a]/70 text-[#1c1308] ring-1 ring-[#8c6b3b]/60 focus-visible:ring-[#8c6b3b]'
                      : 'bg-[#9e1c2b]/65 text-white ring-1 ring-[#e25d72]/70 focus-visible:ring-[#d43b53]'
                    : currentNode.atmosphere === 'calm'
                      ? 'hover:bg-[#e5d9c3] text-[#2d2318] focus-visible:ring-[#8c6b3b]'
                      : 'hover:bg-white/10 text-[#efe9f0] focus-visible:ring-[#d43b53]'
                }`}
              >
                <FastForward
                  className={`w-4 h-4 sm:w-3.5 sm:h-3.5 shrink-0 ${isFastForwarding ? 'animate-pulse' : ''}`}
                  aria-hidden="true"
                />
                <span className="hidden lg:inline">
                  {isFastForwarding ? 'Стоп' : 'Перемотка'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setIsSettingsOpen(true)}
                title="Микшер звука и скорость текста"
                aria-label="Настройки звука и текста"
                className={`hidden lg:inline-flex min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-medium items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 ${
                  currentNode.atmosphere === 'calm'
                    ? 'hover:bg-[#e5d9c3] text-[#2d2318] focus-visible:ring-[#8c6b3b]'
                    : 'hover:bg-white/10 text-[#efe9f0] focus-visible:ring-[#d43b53]'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Звук</span>
              </button>

              <button
                type="button"
                onClick={handleToggleSound}
                title={
                  preferences.soundEnabled ? 'Выключить звук' : 'Включить звук'
                }
                aria-label={
                  preferences.soundEnabled ? 'Выключить звук' : 'Включить звук'
                }
                className={`hidden lg:inline-flex p-2 rounded-lg transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 ${
                  currentNode.atmosphere === 'calm'
                    ? 'hover:bg-[#e5d9c3] text-[#2d2318] focus-visible:ring-[#8c6b3b]'
                    : 'hover:bg-white/10 text-[#efe9f0] focus-visible:ring-[#d43b53]'
                }`}
              >
                {preferences.soundEnabled ? (
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <VolumeX className="w-4 h-4 opacity-50" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsFastForwarding(false);
                  setIsRestartConfirmOpen(true);
                }}
                title="Начать главу заново"
                aria-label="Начать главу заново"
                className={`hidden lg:inline-flex p-2 rounded-lg transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 ${
                  currentNode.atmosphere === 'calm'
                    ? 'hover:bg-[#e5d9c3] text-[#2d2318] focus-visible:ring-[#8c6b3b]'
                    : 'hover:bg-white/10 text-[#efe9f0] focus-visible:ring-[#d43b53]'
                }`}
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsFastForwarding(false);
                  setScreen('TITLE');
                }}
                title="Вернуться в меню"
                aria-label="Вернуться в меню"
                className={`hidden lg:inline-flex p-2 rounded-lg transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 ${
                  currentNode.atmosphere === 'calm'
                    ? 'hover:bg-[#e5d9c3] text-[#2d2318] focus-visible:ring-[#8c6b3b]'
                    : 'hover:bg-white/10 text-[#efe9f0] focus-visible:ring-[#d43b53]'
                }`}
              >
                <Home className="w-4 h-4" aria-hidden="true" />
              </button>

              {/* Mobile / Tablet overflow menu trigger */}
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen((v) => !v)}
                aria-expanded={isMobileMenuOpen}
                aria-label={isMobileMenuOpen ? 'Закрыть меню' : 'Открыть меню'}
                className={`lg:hidden min-h-[38px] min-w-[38px] px-2 rounded-lg inline-flex items-center justify-center transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 ${
                  currentNode.atmosphere === 'calm'
                    ? isMobileMenuOpen
                      ? 'bg-[#e5d9c3] text-[#1c1308] focus-visible:ring-[#8c6b3b]'
                      : 'hover:bg-[#e5d9c3] text-[#2d2318] focus-visible:ring-[#8c6b3b]'
                    : isMobileMenuOpen
                      ? 'bg-white/15 text-white focus-visible:ring-[#d43b53]'
                      : 'hover:bg-white/10 text-[#efe9f0] focus-visible:ring-[#d43b53]'
                }`}
              >
                {isMobileMenuOpen ? (
                  <X className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Menu className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </nav>
          </header>

          {/* Mobile / Tablet Overflow Menu */}
          {isMobileMenuOpen && (
            <>
              <div
                className="fixed inset-0 z-30 lg:hidden"
                onClick={() => setIsMobileMenuOpen(false)}
                aria-hidden="true"
              />
              <div
                className={`absolute right-3 top-14 z-40 w-64 rounded-xl border shadow-2xl backdrop-blur-xl p-2 lg:hidden ${
                  currentNode.atmosphere === 'calm'
                    ? 'bg-[#faf6ee]/95 text-[#1c1308] border-[#a88d62]/60'
                    : 'bg-[#120d18]/95 text-[#f3efea] border-white/15'
                }`}
                role="menu"
              >
                <div
                  className={`px-3 py-2 text-[11px] border-b mb-1 flex items-center justify-between gap-2 ${
                    currentNode.atmosphere === 'calm'
                      ? 'text-[#6e5c45] border-[#a88d62]/25'
                      : 'text-[#a89cad] border-white/10'
                  }`}
                >
                  <span className="truncate">{currentNode.actTitle}</span>
                  <span className="tabular-nums shrink-0 font-semibold">
                    {progressPct}%
                  </span>
                </div>

                {/* Live character stats summary */}
                <div
                  className={`px-3 py-1.5 text-[11px] border-b mb-1 flex items-center justify-between gap-2 tabular-nums ${
                    currentNode.atmosphere === 'calm'
                      ? 'text-[#4c3c29] border-[#a88d62]/25'
                      : 'text-[#d9cedc] border-white/10'
                  }`}
                >
                  {(['caring', 'bold', 'calm'] as ChoiceTone[]).map((tone) => (
                    <span
                      key={tone}
                      title={STAT_META[tone].label}
                      className="inline-flex items-center gap-1"
                    >
                      <StatIcon
                        tone={tone}
                        className={`w-3.5 h-3.5 ${
                          currentNode.atmosphere === 'calm'
                            ? STAT_META[tone].calmTextClass
                            : STAT_META[tone].mysticTextClass
                        }`}
                      />
                      <span className="font-semibold">{toneStats[tone]}</span>
                    </span>
                  ))}
                </div>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    setIsSavesOpen(true);
                  }}
                  className={`w-full min-h-[42px] px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-2.5 text-left transition-colors cursor-pointer ${
                    currentNode.atmosphere === 'calm'
                      ? 'hover:bg-[#e8decb]'
                      : 'hover:bg-white/10'
                  }`}
                >
                  <Bookmark className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Сохранения</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    setIsSettingsOpen(true);
                  }}
                  className={`w-full min-h-[42px] px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-2.5 text-left transition-colors cursor-pointer ${
                    currentNode.atmosphere === 'calm'
                      ? 'hover:bg-[#e8decb]'
                      : 'hover:bg-white/10'
                  }`}
                >
                  <SlidersHorizontal className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Звук и скорость текста</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    handleToggleSound();
                  }}
                  className={`w-full min-h-[42px] px-3 py-2 rounded-lg text-xs font-medium flex items-center justify-between gap-2.5 text-left transition-colors cursor-pointer ${
                    currentNode.atmosphere === 'calm'
                      ? 'hover:bg-[#e8decb]'
                      : 'hover:bg-white/10'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    {preferences.soundEnabled ? (
                      <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    ) : (
                      <VolumeX className="w-4 h-4 shrink-0 opacity-60" aria-hidden="true" />
                    )}
                    <span>Звук в игре</span>
                  </span>
                  <span className="text-[11px] opacity-75">
                    {preferences.soundEnabled ? 'Вкл' : 'Выкл'}
                  </span>
                </button>

                <div
                  className={`my-1 border-t ${
                    currentNode.atmosphere === 'calm'
                      ? 'border-[#a88d62]/25'
                      : 'border-white/10'
                  }`}
                />

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    setIsFastForwarding(false);
                    setIsRestartConfirmOpen(true);
                  }}
                  className={`w-full min-h-[42px] px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-2.5 text-left transition-colors cursor-pointer ${
                    currentNode.atmosphere === 'calm'
                      ? 'hover:bg-[#e8decb]'
                      : 'hover:bg-white/10'
                  }`}
                >
                  <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Начать главу заново</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    setIsFastForwarding(false);
                    setScreen('TITLE');
                  }}
                  className={`w-full min-h-[42px] px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-2.5 text-left transition-colors cursor-pointer ${
                    currentNode.atmosphere === 'calm'
                      ? 'hover:bg-[#e8decb]'
                      : 'hover:bg-white/10'
                  }`}
                >
                  <Home className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>На обложку</span>
                </button>
              </div>
            </>
          )}

          {/* +1 Stat Gain Toast */}
          {recentStatGain && !recentFoundMessage && !needsHintsChoice && (
            <div className="absolute top-14 sm:top-16 inset-x-0 z-30 flex justify-center px-3 pointer-events-none">
              <div
                role="status"
                aria-live="polite"
                className={`px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-medium shadow-xl backdrop-blur-md inline-flex items-center gap-2 ${
                  currentNode.atmosphere === 'calm'
                    ? 'bg-[#faf6ee]/95 text-[#231a10] border-[#a88d62]'
                    : 'bg-[#150d18]/95 text-[#f7eef2] border-[#962235]/80'
                }`}
              >
                <StatIcon
                  tone={recentStatGain.tone}
                  className={`w-4 h-4 shrink-0 ${
                    currentNode.atmosphere === 'calm'
                      ? STAT_META[recentStatGain.tone].calmTextClass
                      : STAT_META[recentStatGain.tone].mysticTextClass
                  }`}
                />
                <span>
                  +1 {STAT_META[recentStatGain.tone].label}
                </span>
                <span className="opacity-60 tabular-nums text-[11px]">
                  ({recentStatGain.value})
                </span>
              </div>
            </div>
          )}

          {/* Responsive Stage + Bottom Dialogue Area (or Start-of-Chapter Hints Mode Choice) */}
          {needsHintsChoice ? (
            <HintsChoiceOverlay onSelectHintsMode={handleConfirmHintsMode} />
          ) : (
            <div className="relative flex-1 min-h-0 flex flex-col justify-end">
              <div className="vn-stage-frame">
                <CharacterStage
                  node={currentNode}
                  revealedAnna={revealedAnna}
                  isHidden={
                    Boolean(currentNode.searchHotspots?.length) ||
                    isPortalTransitionActive
                  }
                />
              </div>

              <div className="relative z-20 shrink-0">
                <DialogueFrame
                  node={currentNode}
                  revealedAnna={revealedAnna}
                  textSpeed={isFastForwarding ? 'instant' : preferences.textSpeed}
                  showStatHints={showStatHints}
                  inventory={inventory}
                  flags={flags}
                  canGoBack={historyStack.length > 0}
                  onGoBack={handleGoBack}
                  onAdvance={handleAdvance}
                  onSelectChoice={handleSelectChoice}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {screen === 'CHAPTER_END' && (
        <ChapterEndScreen
          choicesMadeCount={choicesMadeCount}
          unlockedCount={unlockedCharacterIds.length}
          flags={flags}
          inventory={inventory}
          toneStats={toneStats}
          endingMeta={currentNode.endingMeta}
          canRewind={historyStack.length > 0}
          onRewind={handleRewindFromEnding}
          onReplay={handleStartNew}
          onReturnTitle={() => setScreen('TITLE')}
          onOpenCodex={() => setIsCodexOpen(true)}
        />
      )}

      {/* Modals */}
      <InventoryModal
        isOpen={isInventoryOpen}
        inventory={inventory}
        onClose={() => setIsInventoryOpen(false)}
      />

      <CodexModal
        isOpen={isCodexOpen}
        unlockedCharacterIds={unlockedCharacterIds}
        revealedAnna={revealedAnna}
        toneStats={toneStats}
        onClose={() => setIsCodexOpen(false)}
      />

      <BacklogModal
        isOpen={isBacklogOpen}
        entries={backlog}
        onClose={() => setIsBacklogOpen(false)}
      />

      <AudioSettingsModal
        isOpen={isSettingsOpen}
        preferences={preferences}
        showStatHints={showStatHints}
        onToggleStatHints={handleToggleStatHints}
        onUpdatePreferences={handleUpdatePreferences}
        onResetDefaults={handleResetPreferences}
        onPreviewSfx={() => soundEngine.playChoice(currentNode.atmosphere)}
        onClose={() => setIsSettingsOpen(false)}
      />

      <SaveLoadModal
        isOpen={isSavesOpen}
        canSave={screen === 'PLAYING'}
        slots={manualSaveSlots}
        currentLocationLabel={currentNode.locationLabel}
        currentHasChoices={Boolean(currentNode.choices?.length)}
        onSaveSlot={handleSaveToSlot}
        onLoadSlot={handleLoadFromSlot}
        onDeleteSlot={handleDeleteSaveSlot}
        onClose={() => setIsSavesOpen(false)}
      />

      <PortalTransitionOverlay
        isActive={isPortalTransitionActive}
        onMidpointSwitch={handlePortalMidpoint}
        onComplete={handlePortalComplete}
      />

      {isRestartConfirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="restart-confirm-title"
        >
          <div className="w-full max-w-md rounded-2xl bg-[#100d15] border border-white/15 text-[#f3efea] p-6 shadow-2xl">
            <h2
              id="restart-confirm-title"
              className="text-xl font-semibold text-white mb-2"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Начать главу заново?
            </h2>
            <p className="text-sm text-[#c7bcc8] leading-relaxed mb-6">
              Текущий автопрогресс главы 1 будет сброшен к самому началу.
              Сохранённые слоты останутся без изменений.
            </p>
            <div className="flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsRestartConfirmOpen(false)}
                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-sm font-medium text-[#f3efea] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
              >
                Отмена
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsRestartConfirmOpen(false);
                  handleStartNew();
                }}
                className="px-5 py-2.5 rounded-xl bg-[#9e1c2b] hover:bg-[#b52233] text-sm font-semibold text-white transition-colors inline-flex items-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e85d6f]"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                Начать главу заново
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
