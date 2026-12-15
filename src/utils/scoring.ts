import type { PurposeKey, Rod } from '../types/rod';

export interface PurposeMeta {
  key: PurposeKey;
  label: string;
  shortLabel: string;
  code: string;
  accent: string;
  rationale: string;
  priorityMetrics: string[];
}

export const PURPOSES: PurposeMeta[] = [
  {
    key: 'overall',
    label: 'Tổng Thể (Overall Meta)',
    shortLabel: 'Tổng Thể',
    code: 'IDX-ALL',
    accent: '#38BDF8',
    rationale:
      'Chỉ số tổng hợp minh bạch: 32% Boss/Hunt + 30% Farm C$/Event + 23% AFK/Macro + 15% Anti-Slop Aesthetics (không phạt cần Vĩnh Viễn bị Blacklist Wish).',
    priorityMetrics: ['32% Boss/Hunt', '30% C$/Event', '23% AFK/Macro', '15% Anti-Slop'],
  },
  {
    key: 'bossHunt',
    label: 'Boss / Hunt / Progress-Locked',
    shortLabel: 'Boss / Hunt',
    code: 'OPS-BOSS',
    accent: '#F43F5E',
    rationale:
      'Ưu tiên đục cá khóa tốc độ kéo (Wrath of Olympus, Hunt, Secret): Forced Progress Speed, cơ chế Stun/Slash/Harpoon/Tap-Burst, Durability 200 và PPS thực tế.',
    priorityMetrics: ['Forced Progress Speed', 'Stun / Harpoon / Slash', 'Durability (Lava/Brine)', 'PPS'],
  },
  {
    key: 'moneyEvent',
    label: 'Farm Tiền C$ & Sự Kiện (Peppermints)',
    shortLabel: 'Farm C$ / Event',
    code: 'ECO-FARM',
    accent: '#10B981',
    rationale:
      'Tối ưu công thức [Sản lượng cá / Duplication] × [Hệ số Đột biến] × [Nhân Cân nặng cuối] × [Tốc độ kéo]. Tính cả lợi thế sự kiện Fischmas 3 & Rare Finds.',
    priorityMetrics: ['Final Weight Multiplier', 'Mutation × Chance', 'Duplication / PB Bypass', 'Catch Speed'],
  },
  {
    key: 'afkMacro',
    label: 'Treo Máy / AFK / Macro Nhàn',
    shortLabel: 'AFK / Macro',
    code: 'AUT-AFK',
    accent: '#60A5FA',
    rationale:
      'Ưu tiên Control rộng (≥ 0.20), Resilience cao, Lure ≥ 100% và TUYỆT ĐỐI tránh cơ chế phá macro (không bắt căn Parry, QTE Soul Judgement, hay Resilience âm sâu).',
    priorityMetrics: ['Control Bar Width', 'Resilience ≥ 25%', 'Zero QTE / Parry', 'Lure ≥ 100%'],
  },
  {
    key: 'aesthetics',
    label: 'Thẩm Mỹ & Thiết Kế (Anti-Slop)',
    shortLabel: 'Đẹp / Anti-Slop',
    code: 'VIS-TASTE',
    accent: '#A78BFA',
    rationale:
      'Chấm điểm theo chuẩn có gu: phom dáng biểu tượng rõ nét, bảng màu tiết chế, Custom UI/Nhạc nền/Animation có chủ đích — phạt nặng VFX neon/glitter rối mắt.',
    priorityMetrics: ['Clean Silhouette', 'Restrained Palette', 'Custom UI & Anim', 'Low Slop Risk'],
  },
  {
    key: 'wishValue',
    label: "Độ Lời Santa's Wish (Fischmas 2026)",
    shortLabel: "Santa's Wish",
    code: 'WSH-2026',
    accent: '#F59E0B',
    rationale:
      'Ưu tiên cần Limited đã đóng vĩnh viễn (v2.14.0 trở về trước), bỏ qua chuỗi quest/giá 50M–70M C$ nặng nhất, giá trị dùng lâu dài. Tự động chấm 0.0 cho cần bị Blacklist (Masterline).',
    priorityMetrics: ['Limited / Closed Status', 'Bypassed Grind Cost', 'Endgame Longevity', 'No Blacklist'],
  },
];

export const PURPOSE_MAP: Record<PurposeKey, PurposeMeta> = PURPOSES.reduce(
  (acc, item) => {
    acc[item.key] = item;
    return acc;
  },
  {} as Record<PurposeKey, PurposeMeta>
);

export function resolveAssetUrl(relPath: string): string {
  const clean = relPath.replace(/^\/+/, '');
  const base = import.meta.env.BASE_URL || '/';
  return `${base.endsWith('/') ? base : `${base}/`}${clean}`;
}

export function parseNumericStat(raw: string): number {
  const lower = raw.trim().toLowerCase();
  if (lower === 'inf' || lower === 'infkg' || lower === '∞') return Number.POSITIVE_INFINITY;
  if (lower === '-inf' || lower === '-inf%') return Number.NEGATIVE_INFINITY;
  const cleaned = lower.replace(/[,%kgm\s>+]/g, '');
  const n = Number.parseFloat(cleaned);
  return Number.isNaN(n) ? 0 : n;
}

export function getTopMutation(rod: Rod): { name: string; multiplier: number; chance: string } {
  if (!rod.mutations || rod.mutations.length === 0) {
    return { name: 'None', multiplier: 1, chance: '0%' };
  }
  return [...rod.mutations].sort((a, b) => b.multiplier - a.multiplier)[0];
}

export function getControlBarPercent(control: number): number {
  // Fisch minigame bar width: base 30% + control * 100%, clamped cleanly
  const pct = Math.round((0.3 + control) * 100);
  return Math.max(4, Math.min(100, pct));
}

export function getScoreColorClass(score: number): string {
  if (score >= 9.0) return 'text-[#10B981]';
  if (score >= 8.0) return 'text-[#38BDF8]';
  if (score >= 7.0) return 'text-[#E6EDF3]';
  if (score >= 5.5) return 'text-[#F59E0B]';
  return 'text-[#EF4444]';
}

export function getTierBadgeClass(tier: Rod['scores']['tier']): string {
  switch (tier) {
    case 'S+':
      return 'bg-[#F59E0B]/15 text-[#FBBF24] border-[#F59E0B]/40';
    case 'S':
      return 'bg-[#38BDF8]/15 text-[#38BDF8] border-[#38BDF8]/40';
    case 'A+':
      return 'bg-[#10B981]/15 text-[#34D399] border-[#10B981]/40';
    case 'A':
      return 'bg-[#64748B]/20 text-[#CBD5E1] border-[#64748B]/40';
    default:
      return 'bg-[#334155]/25 text-[#94A3B8] border-[#334155]/50';
  }
}

export function getStatusBadgeClass(status: Rod['obtainability']['status']): string {
  switch (status) {
    case 'Limited':
      return 'bg-[#F59E0B]/12 text-[#F59E0B] border-[#F59E0B]/35';
    case 'Event Active':
      return 'bg-[#38BDF8]/12 text-[#38BDF8] border-[#38BDF8]/35';
    case 'Obtainable':
      return 'bg-[#10B981]/12 text-[#10B981] border-[#10B981]/35';
    default:
      return 'bg-[#EF4444]/12 text-[#EF4444] border-[#EF4444]/35';
  }
}

export interface WishSynergyAnalysis {
  headline: string;
  grade: 'OPTIMAL PAIR' | 'STRONG SYNERGY' | 'OVERLAP / CAUTION' | 'BLACKLIST ALERT';
  tone: 'emerald' | 'cyan' | 'amber' | 'crimson';
  coverage: {
    bossHunt: number;
    moneyEvent: number;
    afkMacro: number;
    aesthetics: number;
  };
  notes: string[];
}

export function analyzeWishSynergy(rods: Rod[]): WishSynergyAnalysis {
  const blacklisted = rods.filter((r) => !r.obtainability.wishEligible);
  const nonLimited = rods.filter((r) => r.obtainability.status !== 'Limited' && r.obtainability.wishEligible);

  const coverage = {
    bossHunt: Math.max(...rods.map((r) => r.scores.bossHunt)),
    moneyEvent: Math.max(...rods.map((r) => r.scores.moneyEvent)),
    afkMacro: Math.max(...rods.map((r) => r.scores.afkMacro)),
    aesthetics: Math.max(...rods.map((r) => r.scores.aesthetics)),
  };

  const notes: string[] = [];

  if (blacklisted.length > 0) {
    notes.push(
      `CẢNH BÁO BLACKLIST: ${blacklisted.map((r) => r.name).join(', ')} KHÔNG THỂ chọn bằng vé Santa's Wish — hãy thay thế bằng 1 cây Limited hợp lệ.`
    );
  }
  if (nonLimited.length > 0) {
    notes.push(
      `Lưu ý tiết kiệm vé: ${nonLimited.map((r) => r.name).join(', ')} hiện vẫn cày được (${nonLimited.map((r) => r.obtainability.status).join('/')}). Nên ưu tiên vé Wish cho cần Limited đã đóng vĩnh viễn.`
    );
  }

  if (coverage.bossHunt >= 9.0 && coverage.moneyEvent >= 9.0) {
    notes.push(`Độ phủ thực chiến đỉnh cao: Đục Boss (${coverage.bossHunt.toFixed(1)}) + Cày C$ (${coverage.moneyEvent.toFixed(1)}) đạt chuẩn Endgame S+.`);
  } else if (coverage.bossHunt < 8.0) {
    notes.push(`Lỗ hổng Boss/Hunt (${coverage.bossHunt.toFixed(1)}): Bộ này hơi yếu khi gặp cá khóa tốc độ nặng — cân nhắc ghép thêm Halibut Harpoon, Black Fairy hoặc tự craft Requiem.`);
  }

  if (coverage.afkMacro >= 9.0) {
    notes.push(`Treo AFK / Macro hoàn hảo (${coverage.afkMacro.toFixed(1)}): Có cây giữ thanh cực rộng, cắm farm dài giờ rất nhàn.`);
  } else if (coverage.afkMacro < 7.0) {
    notes.push(`Thiếu cây treo AFK (${coverage.afkMacro.toFixed(1)}): Các cây đang chọn đều đòi hỏi kéo tay hoặc QTE/Parry — cân nhắc ghép thêm Astraeus Serenade, Polaris Serenade hoặc Lullaby.`);
  }

  if (coverage.aesthetics >= 9.0) {
    notes.push(`Gu thẩm mỹ Anti-Slop xuất sắc (${coverage.aesthetics.toFixed(1)}/10): Đạt chuẩn đẹp sạch, không bị hiệu ứng neon rác.`);
  }

  const avgCov = (coverage.bossHunt + coverage.moneyEvent + coverage.afkMacro + coverage.aesthetics) / 4;

  if (blacklisted.length > 0) {
    return {
      headline: 'Phát hiện cần bị chặn khỏi Santa’s Wish (Blacklist)',
      grade: 'BLACKLIST ALERT',
      tone: 'crimson',
      coverage,
      notes,
    };
  }
  if (nonLimited.length === 0 && avgCov >= 9.0 && coverage.bossHunt >= 8.6 && coverage.afkMacro >= 8.5) {
    return {
      headline: 'Cặp Wish Bù Trừ Hoàn Hảo — Phủ Kín Boss, C$, AFK & Thẩm Mỹ',
      grade: 'OPTIMAL PAIR',
      tone: 'emerald',
      coverage,
      notes,
    };
  }
  if (avgCov >= 8.4) {
    return {
      headline: 'Đội Hình Rất Mạnh — Độ Phủ Meta Cao',
      grade: 'STRONG SYNERGY',
      tone: 'cyan',
      coverage,
      notes,
    };
  }
  return {
    headline: 'Có Điểm Trùng Vai Trò Hoặc Hụt Mảng — Nên Cân Nhắc Bù Trừ',
    grade: 'OVERLAP / CAUTION',
    tone: 'amber',
    coverage,
    notes,
  };
}
