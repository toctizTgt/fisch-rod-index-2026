import { AlertTriangle, Check, Scale, Sparkles } from 'lucide-react';
import type { PurposeKey, Rod } from '../types/rod';
import {
  PURPOSE_MAP,
  getScoreColorClass,
  getStatusBadgeClass,
  getTierBadgeClass,
  getTopMutation,
} from '../utils/scoring';
import { RodImage } from './RodImage';

interface RodCardProps {
  rod: Rod;
  rank: number;
  purpose: PurposeKey;
  isCompared: boolean;
  compareDisabled: boolean;
  onSelect: (rod: Rod) => void;
  onToggleCompare: (rodId: string) => void;
}

export function RodCard({
  rod,
  rank,
  purpose,
  isCompared,
  compareDisabled,
  onSelect,
  onToggleCompare,
}: RodCardProps) {
  const activeScore = rod.scores[purpose];
  const purposeMeta = PURPOSE_MAP[purpose];
  const topMut = getTopMutation(rod);
  const isBlacklisted = !rod.obtainability.wishEligible;

  return (
    <article
      className={`group relative flex flex-col bg-[#141B24] border rounded-lg transition-colors duration-150 ${
        isCompared
          ? 'border-[#38BDF8] ring-1 ring-[#38BDF8]/30'
          : 'border-[#222D3D] hover:border-[#364760] hover:bg-[#17202B]'
      }`}
    >
      {/* Top Telemetry Header */}
      <div className="flex items-center justify-between gap-2 px-3.5 pt-3 pb-2 border-b border-[#1E2836]">
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-mono-num text-xs font-bold px-1.5 py-0.5 rounded bg-[#0F141B] border border-[#222D3D] text-[#8B9BB4]">
            #{String(rank).padStart(2, '0')}
          </span>
          <span
            className={`font-mono-num text-[11px] font-bold px-1.5 py-0.5 rounded border ${getTierBadgeClass(
              rod.scores.tier
            )}`}
          >
            {rod.scores.tier}
          </span>
          <span
            className={`text-[10px] font-medium px-1.5 py-0.5 rounded border truncate ${getStatusBadgeClass(
              rod.obtainability.status
            )}`}
          >
            {rod.obtainability.status}
          </span>
        </div>

        <button
          type="button"
          disabled={!isCompared && compareDisabled}
          onClick={(e) => {
            e.stopPropagation();
            onToggleCompare(rod.id);
          }}
          title={
            isCompared
              ? 'Bỏ khỏi khay so sánh'
              : compareDisabled
              ? 'Đã chọn tối đa 3 cây để so sánh'
              : 'Thêm vào bảng so sánh (tối đa 3 cây)'
          }
          className={`flex items-center gap-1 text-[11px] font-mono-num px-2 py-1 rounded border transition-colors ${
            isCompared
              ? 'bg-[#38BDF8]/15 border-[#38BDF8]/60 text-[#38BDF8]'
              : compareDisabled
              ? 'bg-[#0F141B] border-[#1D2633] text-[#455469] cursor-not-allowed'
              : 'bg-[#0F141B] border-[#263345] text-[#8B9BB4] hover:text-[#E6EDF3] hover:border-[#3A4D66]'
          }`}
        >
          {isCompared ? <Check className="w-3 h-3" /> : <Scale className="w-3 h-3" />}
          <span>{isCompared ? 'ĐÃ CHỌN' : 'SO SÁNH'}</span>
        </button>
      </div>

      {/* Clickable Body */}
      <button
        type="button"
        onClick={() => onSelect(rod)}
        className="flex flex-col flex-1 text-left p-3.5 focus:outline-none"
      >
        {/* Visual Preview + Active Score */}
        <div className="flex items-stretch gap-3.5 mb-3">
          <div className="relative w-20 h-24 shrink-0 rounded bg-[#0B1016] border border-[#222D3D] flex items-center justify-center p-1.5 overflow-hidden">
            <RodImage
              src={rod.media.imageUrl}
              fallbackSrc={rod.media.imageFallbackUrl}
              alt={rod.name}
              className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-200"
            />
          </div>

          <div className="flex-1 min-w-0 flex flex-col justify-between">
            <div>
              <h3 className="font-display font-semibold text-[15px] text-[#E6EDF3] group-hover:text-[#38BDF8] transition-colors truncate">
                {rod.name}
              </h3>
              <p className="text-[11px] text-[#8B9BB4] truncate mt-0.5">{rod.aesthetics.theme}</p>
            </div>

            {/* Active Purpose Score Bar */}
            <div className="mt-2 bg-[#0F141B] border border-[#1F2938] rounded p-2">
              <div className="flex items-baseline justify-between mb-1">
                <span className="text-[10px] font-mono-num uppercase tracking-wider text-[#8B9BB4]">
                  {purposeMeta.shortLabel}
                </span>
                <span className={`font-mono-num text-base font-bold leading-none ${getScoreColorClass(activeScore)}`}>
                  {activeScore.toFixed(1)}
                  <span className="text-[10px] text-[#5C6D85] font-normal">/10</span>
                </span>
              </div>
              <div className="h-1.5 w-full bg-[#1C2634] rounded-sm overflow-hidden">
                <div
                  className="h-full rounded-sm transition-all duration-300"
                  style={{
                    width: `${Math.min(100, activeScore * 10)}%`,
                    backgroundColor: isBlacklisted && purpose === 'wishValue' ? '#EF4444' : purposeMeta.accent,
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Blacklist Warning if applicable */}
        {isBlacklisted && (
          <div className="mb-2.5 flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-[#EF4444]/10 border border-[#EF4444]/35 text-[11px] text-[#FCA5A5]">
            <AlertTriangle className="w-3.5 h-3.5 text-[#EF4444] shrink-0" />
            <span className="font-medium truncate">WISH BLACKLISTED — Chỉ cày 100% Bestiary & Journal</span>
          </div>
        )}

        {/* 4-Column Telemetry Strip */}
        <div className="grid grid-cols-4 gap-1.5 bg-[#0F141B] border border-[#1E2836] rounded p-2 mb-3">
          <div>
            <div className="text-[9px] font-mono-num uppercase text-[#667891]">LURE</div>
            <div className="font-mono-num text-xs font-semibold text-[#E6EDF3] truncate">{rod.stats.lureSpeed}</div>
          </div>
          <div>
            <div className="text-[9px] font-mono-num uppercase text-[#667891]">LUCK</div>
            <div className="font-mono-num text-xs font-semibold text-[#E6EDF3] truncate">{rod.stats.luck}</div>
          </div>
          <div>
            <div className="text-[9px] font-mono-num uppercase text-[#667891]">CTRL</div>
            <div
              className={`font-mono-num text-xs font-semibold ${
                rod.stats.control >= 0.2
                  ? 'text-[#10B981]'
                  : rod.stats.control < 0
                  ? 'text-[#EF4444]'
                  : 'text-[#E6EDF3]'
              }`}
            >
              {rod.stats.control > 0 ? `+${rod.stats.control}` : rod.stats.control}
            </div>
          </div>
          <div>
            <div className="text-[9px] font-mono-num uppercase text-[#667891]">RES</div>
            <div
              className={`font-mono-num text-xs font-semibold truncate ${
                rod.stats.resilience.startsWith('-') ? 'text-[#EF4444]' : 'text-[#E6EDF3]'
              }`}
            >
              {rod.stats.resilience}
            </div>
          </div>
        </div>

        {/* Footer Tags: Top Mutation + Slop Risk + Mastery */}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-1.5 pt-2 border-t border-[#1E2836] text-[11px]">
          <div className="flex items-center gap-1 text-[#CBD5E1] min-w-0">
            <Sparkles className="w-3 h-3 text-[#38BDF8] shrink-0" />
            <span className="truncate font-medium">{topMut.name}</span>
            <span className="font-mono-num text-[#10B981] font-semibold shrink-0">{topMut.multiplier}×</span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0 font-mono-num text-[10px]">
            <span
              className={`px-1.5 py-0.5 rounded border ${
                rod.aesthetics.slopRisk === 'None' || rod.aesthetics.slopRisk === 'Low'
                  ? 'bg-[#10B981]/10 border-[#10B981]/30 text-[#34D399]'
                  : rod.aesthetics.slopRisk === 'Medium'
                  ? 'bg-[#F59E0B]/10 border-[#F59E0B]/30 text-[#FBBF24]'
                  : 'bg-[#EF4444]/10 border-[#EF4444]/30 text-[#F87171]'
              }`}
            >
              SLOP:{rod.aesthetics.slopRisk.toUpperCase()}
            </span>
            {rod.mastery.hasMastery && (
              <span className="px-1.5 py-0.5 rounded bg-[#38BDF8]/10 border border-[#38BDF8]/30 text-[#38BDF8]">
                MASTERY
              </span>
            )}
          </div>
        </div>
      </button>
    </article>
  );
}
