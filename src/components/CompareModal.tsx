import { useEffect } from 'react';
import { AlertTriangle, CheckCircle2, Scale, ShieldAlert, X } from 'lucide-react';
import type { Rod } from '../types/rod';
import {
  analyzeWishSynergy,
  getStatusBadgeClass,
  getTierBadgeClass,
  getTopMutation,
  parseNumericStat,
} from '../utils/scoring';
import { RodImage } from './RodImage';

interface CompareModalProps {
  rods: Rod[];
  onRemove: (rodId: string) => void;
  onClose: () => void;
}

export function CompareModal({ rods, onRemove, onClose }: CompareModalProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const synergy = analyzeWishSynergy(rods);

  const numericRows: Array<{
    label: string;
    getVal: (r: Rod) => number;
    format: (r: Rod) => string;
  }> = [
    { label: 'Overall Meta Index', getVal: (r) => r.scores.overall, format: (r) => `${r.scores.overall.toFixed(1)} / 10` },
    { label: 'Boss / Hunt / Progress-Locked', getVal: (r) => r.scores.bossHunt, format: (r) => `${r.scores.bossHunt.toFixed(1)} / 10` },
    { label: 'Farm C$ & Event Currency', getVal: (r) => r.scores.moneyEvent, format: (r) => `${r.scores.moneyEvent.toFixed(1)} / 10` },
    { label: 'Treo AFK / Macro Nhàn', getVal: (r) => r.scores.afkMacro, format: (r) => `${r.scores.afkMacro.toFixed(1)} / 10` },
    { label: 'Thẩm Mỹ (Anti-Slop)', getVal: (r) => r.scores.aesthetics, format: (r) => `${r.scores.aesthetics.toFixed(1)} / 10` },
    {
      label: "Độ Lời Santa's Wish 2026",
      getVal: (r) => r.scores.wishValue,
      format: (r) => (r.obtainability.wishEligible ? `${r.scores.wishValue.toFixed(1)} / 10` : 'BLACKLISTED'),
    },
    { label: 'Lure Speed', getVal: (r) => parseNumericStat(r.stats.lureSpeed), format: (r) => r.stats.lureSpeed },
    { label: 'Luck', getVal: (r) => parseNumericStat(r.stats.luck), format: (r) => r.stats.luck },
    {
      label: 'Control',
      getVal: (r) => r.stats.control,
      format: (r) => (r.stats.control > 0 ? `+${r.stats.control}` : `${r.stats.control}`),
    },
    { label: 'Resilience', getVal: (r) => parseNumericStat(r.stats.resilience), format: (r) => r.stats.resilience },
    { label: 'Max Kg', getVal: (r) => parseNumericStat(r.stats.maxKg), format: (r) => r.stats.maxKg },
    {
      label: 'Top Mutation Multiplier',
      getVal: (r) => getTopMutation(r).multiplier,
      format: (r) => {
        const m = getTopMutation(r);
        return `${m.name} (${m.multiplier}×)`;
      },
    },
  ];

  const toneBorder =
    synergy.tone === 'emerald'
      ? 'bg-[#10B981]/10 border-[#10B981]/40 text-[#A7F3D0]'
      : synergy.tone === 'cyan'
      ? 'bg-[#38BDF8]/10 border-[#38BDF8]/40 text-[#BAE6FD]'
      : synergy.tone === 'crimson'
      ? 'bg-[#EF4444]/10 border-[#EF4444]/40 text-[#FECACA]'
      : 'bg-[#F59E0B]/10 border-[#F59E0B]/40 text-[#FDE68A]';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#05070A]/85 p-2 sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="So sánh đối đầu cần câu"
    >
      <div
        className="w-full max-w-6xl max-h-[92vh] overflow-y-auto bg-[#0D1218] border border-[#2A374B] rounded-xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-20 flex items-center justify-between px-5 py-3.5 bg-[#0D1218]/95 border-b border-[#222D3D]">
          <div className="flex items-center gap-2">
            <Scale className="w-4 h-4 text-[#38BDF8]" />
            <h2 className="font-display text-lg font-bold text-[#E6EDF3]">
              So Sánh Đối Đầu & Chốt Cặp Santa&apos;s Wish ({rods.length} cây)
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded border border-[#222D3D] bg-[#141B24] text-[#8B9BB4] hover:text-[#E6EDF3]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Synergy Verdict Box */}
          <div className={`rounded-lg border p-4 ${toneBorder}`}>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2">
                {synergy.tone === 'crimson' ? (
                  <ShieldAlert className="w-5 h-5 text-[#EF4444]" />
                ) : synergy.tone === 'amber' ? (
                  <AlertTriangle className="w-5 h-5 text-[#F59E0B]" />
                ) : (
                  <CheckCircle2 className="w-5 h-5 text-[#10B981]" />
                )}
                <span className="font-display font-bold text-sm sm:text-base">{synergy.headline}</span>
              </div>
              <span className="font-mono-num text-[11px] font-bold px-2 py-0.5 rounded bg-[#090C10]/60 border border-current">
                {synergy.grade}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 my-3">
              {[
                { label: 'Phủ Boss / Hunt', v: synergy.coverage.bossHunt },
                { label: 'Phủ Farm C$', v: synergy.coverage.moneyEvent },
                { label: 'Phủ AFK / Macro', v: synergy.coverage.afkMacro },
                { label: 'Phủ Thẩm Mỹ', v: synergy.coverage.aesthetics },
              ].map((c) => (
                <div key={c.label} className="bg-[#090C10]/55 border border-white/10 rounded px-3 py-2">
                  <div className="text-[10px] font-mono-num uppercase opacity-80">{c.label}</div>
                  <div className="font-mono-num text-base font-bold">{c.v.toFixed(1)}/10</div>
                </div>
              ))}
            </div>

            <ul className="space-y-1 text-xs leading-relaxed">
              {synergy.notes.map((n, i) => (
                <li key={i}>• {n}</li>
              ))}
            </ul>
          </div>

          {/* Comparison Matrix */}
          <div className="overflow-x-auto bg-[#141B24] border border-[#222D3D] rounded-lg">
            <table className="w-full border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-[#0F141B] border-b border-[#222D3D]">
                  <th className="p-3.5 text-left font-mono-num text-[11px] uppercase text-[#667891] w-52">
                    Hạng Mục So Sánh
                  </th>
                  {rods.map((rod) => (
                    <th key={rod.id} className="p-3.5 text-left min-w-[200px] border-l border-[#1E2836]">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <div className="w-10 h-12 rounded bg-[#090C10] border border-[#222D3D] flex items-center justify-center p-1 shrink-0">
                            <RodImage
                              src={rod.media.imageUrl}
                              fallbackSrc={rod.media.imageFallbackUrl}
                              alt={rod.name}
                              className="max-h-full max-w-full object-contain"
                            />
                          </div>
                          <div>
                            <div className="font-display font-bold text-[#E6EDF3] text-sm">{rod.name}</div>
                            <div className="flex items-center gap-1.5 mt-1">
                              <span
                                className={`font-mono-num text-[10px] px-1.5 py-0.5 rounded border ${getTierBadgeClass(
                                  rod.scores.tier
                                )}`}
                              >
                                {rod.scores.tier}
                              </span>
                              <span
                                className={`text-[10px] px-1.5 py-0.5 rounded border ${getStatusBadgeClass(
                                  rod.obtainability.status
                                )}`}
                              >
                                {rod.obtainability.status}
                              </span>
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemove(rod.id)}
                          title="Bỏ cây này"
                          className="p-1 rounded hover:bg-[#1E293B] text-[#667891] hover:text-[#EF4444]"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E2836]">
                {numericRows.map((row) => {
                  const vals = rods.map((r) => row.getVal(r));
                  const maxVal = Math.max(...vals);
                  const allEqual = vals.every((v) => v === vals[0]);

                  return (
                    <tr key={row.label} className="hover:bg-[#18212D]">
                      <td className="p-3 font-medium text-[#8B9BB4]">{row.label}</td>
                      {rods.map((rod, idx) => {
                        const isWinner = !allEqual && vals[idx] === maxVal;
                        const isBlacklistCell =
                          row.label.includes('Wish') && !rod.obtainability.wishEligible;

                        return (
                          <td
                            key={rod.id}
                            className={`p-3 border-l border-[#1E2836] font-mono-num ${
                              isBlacklistCell
                                ? 'text-[#EF4444] font-bold bg-[#EF4444]/8'
                                : isWinner
                                ? 'text-[#10B981] font-bold bg-[#10B981]/8'
                                : 'text-[#CBD5E1]'
                            }`}
                          >
                            {row.format(rod)}
                            {isWinner && !isBlacklistCell && (
                              <span className="ml-1.5 text-[10px] px-1 py-0.5 rounded bg-[#10B981]/20 text-[#34D399]">
                                WIN
                              </span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}

                {/* Qualitative rows */}
                <tr>
                  <td className="p-3 font-medium text-[#8B9BB4]">Durability / Special Flags</td>
                  {rods.map((rod) => (
                    <td key={rod.id} className="p-3 border-l border-[#1E2836]">
                      <div className="flex flex-wrap gap-1">
                        {rod.stats.specialFlags.slice(0, 4).map((f) => (
                          <span
                            key={f}
                            className="font-mono-num text-[10px] px-1.5 py-0.5 rounded bg-[#0F141B] border border-[#263345] text-[#CBD5E1]"
                          >
                            {f}
                          </span>
                        ))}
                      </div>
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="p-3 font-medium text-[#8B9BB4]">Slop Risk & Theme</td>
                  {rods.map((rod) => (
                    <td key={rod.id} className="p-3 border-l border-[#1E2836] text-xs text-[#CBD5E1]">
                      <div className="font-mono-num text-[11px] font-semibold text-[#A78BFA] mb-0.5">
                        SLOP RISK: {rod.aesthetics.slopRisk.toUpperCase()}
                      </div>
                      <div>{rod.aesthetics.theme}</div>
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="p-3 font-medium text-[#8B9BB4]">Best Boss / C$ Enchants</td>
                  {rods.map((rod) => (
                    <td key={rod.id} className="p-3 border-l border-[#1E2836] text-xs text-[#CBD5E1] space-y-1">
                      <div>
                        <span className="text-[#F43F5E] font-mono-num">BOSS:</span> {rod.bestEnchants.bossHunt[0]}
                      </div>
                      <div>
                        <span className="text-[#10B981] font-mono-num">C$:</span> {rod.bestEnchants.moneyEvent[0]}
                      </div>
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="p-3 font-medium text-[#8B9BB4]">Ghi chú Santa&apos;s Wish</td>
                  {rods.map((rod) => (
                    <td key={rod.id} className="p-3 border-l border-[#1E2836] text-xs text-[#CBD5E1] leading-relaxed">
                      {rod.obtainability.wishNote}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
