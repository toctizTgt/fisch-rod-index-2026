import type { RodScores } from '../types/rod';

interface TelemetryChartProps {
  scores: RodScores;
}

const AXES: Array<{ key: keyof Pick<RodScores, 'bossHunt' | 'moneyEvent' | 'afkMacro' | 'aesthetics' | 'wishValue'>; label: string; short: string; color: string }> = [
  { key: 'bossHunt', label: 'Boss / Hunt', short: 'BOSS', color: '#F43F5E' },
  { key: 'moneyEvent', label: 'Farm C$ / Event', short: 'FARM', color: '#10B981' },
  { key: 'afkMacro', label: 'AFK / Macro', short: 'AFK', color: '#60A5FA' },
  { key: 'aesthetics', label: 'Anti-Slop Aesthetic', short: 'VIS', color: '#A78BFA' },
  { key: 'wishValue', label: "Santa's Wish Value", short: 'WISH', color: '#F59E0B' },
];

export function TelemetryChart({ scores }: TelemetryChartProps) {
  const cx = 110;
  const cy = 110;
  const maxR = 76;

  const getPoint = (index: number, value: number) => {
    const angle = (-Math.PI / 2) + (index * 2 * Math.PI) / AXES.length;
    const r = (Math.max(0, Math.min(10, value)) / 10) * maxR;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  const polygonPoints = AXES.map((a, i) => {
    const pt = getPoint(i, scores[a.key]);
    return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
  }).join(' ');

  const rings = [2.5, 5.0, 7.5, 10.0];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-[220px_1fr] gap-4 items-center bg-[#0F141B] border border-[#222D3D] rounded-lg p-4">
      <div className="flex justify-center">
        <svg viewBox="0 0 220 220" className="w-[205px] h-[205px]" aria-label="Biểu đồ 5 trục chỉ số cần câu">
          {rings.map((ring) => {
            const pts = AXES.map((_, i) => {
              const p = getPoint(i, ring);
              return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
            }).join(' ');
            return (
              <polygon
                key={ring}
                points={pts}
                fill="none"
                stroke="#222D3D"
                strokeWidth={ring === 10 ? 1.2 : 0.8}
                strokeDasharray={ring === 10 ? undefined : '2 2'}
              />
            );
          })}

          {AXES.map((axis, i) => {
            const outer = getPoint(i, 10);
            const labelPt = getPoint(i, 12.1);
            return (
              <g key={axis.key}>
                <line x1={cx} y1={cy} x2={outer.x} y2={outer.y} stroke="#222D3D" strokeWidth="0.9" />
                <text
                  x={labelPt.x}
                  y={labelPt.y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill="#8B9BB4"
                  fontSize="9.5"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="600"
                >
                  {axis.short}
                </text>
              </g>
            );
          })}

          <polygon
            points={polygonPoints}
            fill="rgba(56, 189, 248, 0.18)"
            stroke="#38BDF8"
            strokeWidth="1.8"
          />

          {AXES.map((axis, i) => {
            const pt = getPoint(i, scores[axis.key]);
            return (
              <circle
                key={axis.key}
                cx={pt.x}
                cy={pt.y}
                r="3.2"
                fill={axis.color}
                stroke="#090C10"
                strokeWidth="1.2"
              />
            );
          })}
        </svg>
      </div>

      <div className="space-y-2.5">
        <div className="flex items-center justify-between border-b border-[#222D3D] pb-2 mb-1">
          <span className="text-[11px] uppercase tracking-wider text-[#8B9BB4] font-mono-num">
            5-Axis Telemetry Readout
          </span>
          <span className="text-xs font-mono-num text-[#38BDF8] font-semibold">
            OVERALL {scores.overall.toFixed(1)} / 10
          </span>
        </div>

        {AXES.map((axis) => {
          const val = scores[axis.key];
          return (
            <div key={axis.key} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#CBD5E1] font-medium">{axis.label}</span>
                <span className="font-mono-num font-semibold text-[#E6EDF3]">
                  {val.toFixed(1)}
                  <span className="text-[#5C6D85]">/10</span>
                </span>
              </div>
              <div className="h-1.5 w-full bg-[#1A2330] rounded-sm overflow-hidden">
                <div
                  className="h-full rounded-sm transition-all duration-300"
                  style={{ width: `${Math.min(100, val * 10)}%`, backgroundColor: axis.color }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
