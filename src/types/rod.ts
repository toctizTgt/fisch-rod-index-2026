export type RodObtainabilityStatus =
  | 'Obtainable'
  | 'Limited'
  | 'Event Active'
  | 'Unobtainable';

export type RodCategory =
  | 'Endgame Limited'
  | 'Endgame Permanent'
  | 'Mid-to-Late Meta'
  | 'Fischmas 3 & Unique';

export type SlopRiskLevel = 'None' | 'Low' | 'Medium' | 'High';

export type RodTier = 'S+' | 'S' | 'A+' | 'A' | 'B';

export type PurposeKey =
  | 'overall'
  | 'bossHunt'
  | 'moneyEvent'
  | 'afkMacro'
  | 'aesthetics'
  | 'wishValue';

export interface RodMutation {
  name: string;
  multiplier: number;
  chance: string;
}

export interface RodObtainability {
  status: RodObtainabilityStatus;
  method: string;
  levelRequirement: number;
  wishEligible: boolean;
  wishNote: string;
}

export interface RodStats {
  lureSpeed: string;
  luck: string;
  control: number;
  resilience: string;
  maxKg: string;
  lineDistance: string;
  durability: number | string;
  specialFlags: string[];
}

export interface RodMastery {
  hasMastery: boolean;
  summary: string;
  skins: string[];
}

export interface RodBestEnchants {
  bossHunt: string[];
  moneyEvent: string[];
  afkMacro: string[];
}

export interface RodAesthetics {
  theme: string;
  visualStyleTags: string[];
  slopRisk: SlopRiskLevel;
  aestheticNotes: string;
}

export interface RodScores {
  bossHunt: number;
  moneyEvent: number;
  afkMacro: number;
  aesthetics: number;
  wishValue: number;
  overall: number;
  tier: RodTier;
}

export interface RodCommunityVerdict {
  approvalRating: string;
  pros: string[];
  cons: string[];
  summary: string;
}

export interface RodMedia {
  imageUrl: string;
  imageFallbackUrl: string;
  youtubeVideoId: string;
  youtubeTitle: string;
  youtubeTimestampSec: number;
}

export interface Rod {
  id: string;
  name: string;
  category: RodCategory;
  obtainability: RodObtainability;
  stats: RodStats;
  passives: string[];
  mastery: RodMastery;
  mutations: RodMutation[];
  bestEnchants: RodBestEnchants;
  aesthetics: RodAesthetics;
  scores: RodScores;
  communityVerdict: RodCommunityVerdict;
  media: RodMedia;
  sources: string[];
  lastVerifiedDate: string;
}
