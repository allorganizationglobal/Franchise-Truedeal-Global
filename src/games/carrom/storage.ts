import { ArenaTier, StrikerTheme, StrikerThemeId, WalletProfile } from './types';

export const STORAGE_KEY = 'truedeal_royal_carrom_profile_v1';

export const STRIKER_THEMES: StrikerTheme[] = [
  {
    id: 'royal_gold',
    name: 'Royal Gold Striker',
    subtitle: 'Brushed 24K Mandala · English Birch',
    unlockCost: 0,
    primaryColor: '#f59e0b',
    secondaryColor: '#78350f',
    accentColor: '#fef3c7',
    ringColor: '#fbbf24',
    auraColor: 'rgba(245, 158, 11, 0.55)',
    boardTint: 'birch_royal',
    boardLabel: 'Tournament English Birch',
    frameColor: '#2c1410',
    frameHighlight: '#5e2c22',
    brassColor: '#d4a13c'
  },
  {
    id: 'classic_ivory',
    name: 'Classic Ivory Striker',
    subtitle: 'Heritage Acrylic · Maple Tournament',
    unlockCost: 0,
    primaryColor: '#f8fafc',
    secondaryColor: '#334155',
    accentColor: '#e2e8f0',
    ringColor: '#b91c1c',
    auraColor: 'rgba(248, 250, 252, 0.45)',
    boardTint: 'classic_maple',
    boardLabel: 'Classic Heritage Maple',
    frameColor: '#3a1c12',
    frameHighlight: '#6b3423',
    brassColor: '#c9a050'
  },
  {
    id: 'emerald_tiger',
    name: 'Emerald Tiger Striker',
    subtitle: 'Imperial Jade · Velvet Birch Reserve',
    unlockCost: 750,
    primaryColor: '#10b981',
    secondaryColor: '#064e3b',
    accentColor: '#d1fae5',
    ringColor: '#34d399',
    auraColor: 'rgba(16, 185, 129, 0.55)',
    boardTint: 'emerald_baize',
    boardLabel: 'Emerald Reserve Birch',
    frameColor: '#16211c',
    frameHighlight: '#274034',
    brassColor: '#d4a84b'
  },
  {
    id: 'obsidian_diamond',
    name: 'Obsidian Diamond Striker',
    subtitle: 'Carbon Onyx · Rosewood VIP Edition',
    unlockCost: 1500,
    primaryColor: '#1e293b',
    secondaryColor: '#020617',
    accentColor: '#e2e8f0',
    ringColor: '#38bdf8',
    auraColor: 'rgba(56, 189, 248, 0.50)',
    boardTint: 'obsidian_walnut',
    boardLabel: 'Obsidian Walnut VIP',
    frameColor: '#171316',
    frameHighlight: '#362d33',
    brassColor: '#e5b95c'
  }
];

export const ARENA_TIERS: ArenaTier[] = [
  {
    id: 'free',
    name: 'Free Practice',
    city: 'Global Lounge',
    entryFee: 0,
    prizePool: 0,
    accent: '#94a3b8',
    recommendedDifficulty: 'easy',
    description: 'Zero-risk practice board to master rebounds, cuts, and Queen covers.'
  },
  {
    id: 'mumbai',
    name: 'Mumbai Club',
    city: 'Mumbai, India',
    entryFee: 100,
    prizePool: 180,
    accent: '#10b981',
    recommendedDifficulty: 'easy',
    description: 'Fast club-room stakes with traditional championship pace.'
  },
  {
    id: 'dubai',
    name: 'Dubai Royal',
    city: 'Dubai, UAE',
    entryFee: 500,
    prizePool: 950,
    accent: '#f59e0b',
    recommendedDifficulty: 'pro',
    description: 'High-stakes VIP suite for sharp cut shots and tactical Queen plays.'
  },
  {
    id: 'london',
    name: 'London Championship',
    city: 'London, UK',
    entryFee: 2500,
    prizePool: 4800,
    accent: '#ef4444',
    recommendedDifficulty: 'grandmaster',
    description: 'Grandmaster championship arena for elite title contenders.'
  }
];

export const DEFAULT_PROFILE: WalletProfile = {
  balance: 10000,
  unlockedThemes: ['royal_gold', 'classic_ivory'],
  selectedTheme: 'royal_gold',
  muted: false,
  totalMatches: 0,
  totalWins: 0,
  bestStreak: 0,
  totalWinnings: 0
};

export function loadCarromProfile(): WalletProfile {
  if (typeof window === 'undefined') return { ...DEFAULT_PROFILE };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROFILE };
    const parsed = JSON.parse(raw) as Partial<WalletProfile>;
    const validThemes: StrikerThemeId[] = STRIKER_THEMES.map((t) => t.id);
    const unlocked = Array.isArray(parsed.unlockedThemes)
      ? Array.from(
          new Set<StrikerThemeId>([
            'royal_gold',
            'classic_ivory',
            ...parsed.unlockedThemes.filter((id): id is StrikerThemeId =>
              validThemes.includes(id as StrikerThemeId)
            )
          ])
        )
      : [...DEFAULT_PROFILE.unlockedThemes];

    const selected: StrikerThemeId =
      parsed.selectedTheme && unlocked.includes(parsed.selectedTheme)
        ? parsed.selectedTheme
        : 'royal_gold';

    return {
      balance:
        typeof parsed.balance === 'number' && Number.isFinite(parsed.balance)
          ? Math.max(0, Math.round(parsed.balance))
          : DEFAULT_PROFILE.balance,
      unlockedThemes: unlocked,
      selectedTheme: selected,
      muted: Boolean(parsed.muted),
      totalMatches: typeof parsed.totalMatches === 'number' ? Math.max(0, parsed.totalMatches) : 0,
      totalWins: typeof parsed.totalWins === 'number' ? Math.max(0, parsed.totalWins) : 0,
      bestStreak: typeof parsed.bestStreak === 'number' ? Math.max(0, parsed.bestStreak) : 0,
      totalWinnings:
        typeof parsed.totalWinnings === 'number' ? Math.max(0, Math.round(parsed.totalWinnings)) : 0
    };
  } catch {
    return { ...DEFAULT_PROFILE };
  }
}

export function saveCarromProfile(profile: WalletProfile): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota issues
  }
}

export function getThemeById(id: StrikerThemeId): StrikerTheme {
  return STRIKER_THEMES.find((t) => t.id === id) || STRIKER_THEMES[0];
}

export function getArenaTierById(id: ArenaTier['id']): ArenaTier {
  return ARENA_TIERS.find((t) => t.id === id) || ARENA_TIERS[0];
}

export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}
