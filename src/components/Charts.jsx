import { useState } from 'react';

export function DonutChart({
  title,
  subtitle,
  segments,
  centerLabel,
  centerValue,
  emptyText = 'No data yet',
  onSegmentClick,
  activeKey,
}) {
  const [hoveredKey, setHoveredKey] = useState(null);
  const total = segments.reduce((acc, s) => acc + s.value, 0);

  const radius = 58;
  const circumference = 2 * Math.PI * radius;

  const hoveredSeg = hoveredKey ? segments.find((s) => s.key === hoveredKey) : null;
  const displayCenterValue = hoveredSeg ? hoveredSeg.value : centerValue;
  const displayCenterLabel = hoveredSeg ? hoveredSeg.label : centerLabel;

  const computedSlices = segments.reduce(
    (acc, seg) => {
      if (seg.value <= 0 || total <= 0) return acc;
      const fraction = seg.value / total;
      const strokeLength = Math.max(0, fraction * circumference - (segments.length > 1 ? 3 : 0));
      const dashOffset = -acc.accumulated * circumference;
      acc.items.push({
        ...seg,
        fraction,
        strokeLength,
        dashOffset,
      });
      acc.accumulated += fraction;
      return acc;
    },
    { accumulated: 0, items: [] }
  ).items;

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900/90">
      <div>
        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{title}</h3>
        {subtitle && <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>}
      </div>

      {total === 0 ? (
        <div className="flex min-h-48 items-center justify-center text-xs text-slate-400 dark:text-slate-500">
          {emptyText}
        </div>
      ) : (
        <div className="mt-4 flex flex-col items-center gap-5 sm:flex-row">
          <div className="relative flex h-40 w-40 shrink-0 items-center justify-center">
            <svg viewBox="0 0 150 150" className="h-full w-full -rotate-90">
              <circle
                cx="75"
                cy="75"
                r={radius}
                fill="transparent"
                stroke="currentColor"
                strokeWidth="16"
                className="text-slate-100 dark:text-slate-800"
              />
              {computedSlices.map((slice) => {
                const isActive = activeKey === slice.key || hoveredKey === slice.key;
                return (
                  <circle
                    key={slice.key}
                    cx="75"
                    cy="75"
                    r={radius}
                    fill="transparent"
                    stroke={slice.color}
                    strokeWidth={isActive ? '20' : '16'}
                    strokeLinecap="round"
                    strokeDasharray={`${slice.strokeLength} ${circumference}`}
                    strokeDashoffset={slice.dashOffset}
                    onMouseEnter={() => setHoveredKey(slice.key)}
                    onMouseLeave={() => setHoveredKey(null)}
                    onClick={() => onSegmentClick?.(slice.key)}
                    className={`transition-all duration-300 ${
                      onSegmentClick ? 'cursor-pointer' : ''
                    } ${activeKey && activeKey !== slice.key ? 'opacity-45' : 'opacity-100'}`}
                  />
                );
              })}
            </svg>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-mono-num text-2xl font-extrabold text-slate-900 dark:text-white">
                {displayCenterValue}
              </span>
              <span className="max-w-22 truncate text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {displayCenterLabel}
              </span>
            </div>
          </div>

          <div className="grid w-full flex-1 grid-cols-2 gap-2 sm:grid-cols-1">
            {segments
              .filter((s) => s.value > 0)
              .map((seg) => {
                const pct = Math.round((seg.value / total) * 100);
                const isSelected = activeKey === seg.key;
                return (
                  <button
                    key={seg.key}
                    type="button"
                    onMouseEnter={() => setHoveredKey(seg.key)}
                    onMouseLeave={() => setHoveredKey(null)}
                    onClick={() => onSegmentClick?.(seg.key)}
                    className={`flex items-center justify-between gap-2 rounded-xl border px-2.5 py-1.5 text-left text-xs transition ${
                      isSelected
                        ? 'border-indigo-500 bg-indigo-50/70 dark:border-indigo-400 dark:bg-indigo-500/15'
                        : 'border-slate-100 bg-slate-50/70 hover:bg-slate-100/80 dark:border-slate-800 dark:bg-slate-800/50 dark:hover:bg-slate-800'
                    } ${onSegmentClick ? 'cursor-pointer' : 'cursor-default'}`}
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: seg.color }}
                      />
                      <span className="truncate font-semibold text-slate-700 dark:text-slate-200">
                        {seg.label}
                      </span>
                    </div>
                    <span className="shrink-0 font-mono-num text-[11px] font-bold text-slate-600 dark:text-slate-300">
                      {seg.value} <span className="font-normal opacity-60">({pct}%)</span>
                    </span>
                  </button>
                );
              })}
          </div>
        </div>
      )}
    </div>
  );
}

export function HorizontalBarChart({
  title,
  subtitle,
  items,
  maxValue = 100,
  emptyText = 'No data yet',
}) {
  return (
    <div className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900/90">
      <div>
        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{title}</h3>
        {subtitle && <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>}
      </div>

      {items.length === 0 ? (
        <div className="flex min-h-48 items-center justify-center text-xs text-slate-400 dark:text-slate-500">
          {emptyText}
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          {items.map((item) => {
            const pct = Math.max(2, Math.min(100, (item.value / maxValue) * 100));
            return (
              <div key={item.key} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="truncate font-semibold text-slate-800 dark:text-slate-200">
                      {item.label}
                    </span>
                    {item.sublabel && (
                      <span className="shrink-0 text-[11px] text-slate-400 dark:text-slate-500">
                        {item.sublabel}
                      </span>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <span className="font-mono-num font-bold text-slate-900 dark:text-slate-100">
                      {item.displayValue}
                    </span>
                    {item.badge}
                  </div>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: item.color,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function LineTrendChart({
  title,
  subtitle,
  points,
  maxValue = 10,
  emptyText = 'Add 2+ graded semesters to view trend',
}) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  if (points.length === 0) {
    return (
      <div className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900/90">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{title}</h3>
          {subtitle && (
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
          )}
        </div>
        <div className="flex min-h-40 items-center justify-center text-xs text-slate-400 dark:text-slate-500">
          {emptyText}
        </div>
      </div>
    );
  }

  const width = 360;
  const height = 140;
  const padX = 28;
  const padY = 18;
  const plotW = width - padX * 2;
  const plotH = height - padY * 2;

  const coords = points.map((p, idx) => {
    const x = points.length === 1 ? width / 2 : padX + (idx / (points.length - 1)) * plotW;
    const clamped = Math.max(0, Math.min(maxValue, p.value));
    const y = padY + (1 - clamped / maxValue) * plotH;
    return { ...p, x, y };
  });

  const linePath = coords.map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x} ${c.y}`).join(' ');
  const areaPath =
    coords.length > 1
      ? `${linePath} L ${coords[coords.length - 1].x} ${height - padY} L ${coords[0].x} ${height - padY} Z`
      : '';

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900/90">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{title}</h3>
          {subtitle && (
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
          )}
        </div>
        {hoveredIdx !== null && coords[hoveredIdx] && (
          <span className="rounded-lg bg-indigo-50 px-2 py-0.5 font-mono-num text-xs font-bold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
            {coords[hoveredIdx].label}: {coords[hoveredIdx].value.toFixed(2)}
          </span>
        )}
      </div>

      <div className="mt-3">
        <svg viewBox={`0 0 ${width} ${height + 22}`} className="w-full overflow-visible">
          <defs>
            <linearGradient id="sgpaAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6366f1" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
            </linearGradient>
          </defs>

          {[0, 5, 7.5, 10].map((tick) => {
            const y = padY + (1 - tick / maxValue) * plotH;
            return (
              <g key={tick}>
                <line
                  x1={padX}
                  x2={width - padX}
                  y1={y}
                  y2={y}
                  stroke="currentColor"
                  strokeDasharray="3 3"
                  className="text-slate-200 dark:text-slate-800"
                />
                <text
                  x={padX - 6}
                  y={y + 3}
                  textAnchor="end"
                  className="fill-slate-400 font-mono-num text-[9px] dark:fill-slate-500"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {areaPath && <path d={areaPath} fill="url(#sgpaAreaGrad)" />}
          {coords.length > 1 && (
            <path
              d={linePath}
              fill="none"
              stroke="#6366f1"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {coords.map((c, idx) => (
            <g
              key={`${c.label}-${idx}`}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="cursor-pointer"
            >
              <circle
                cx={c.x}
                cy={c.y}
                r={hoveredIdx === idx ? '6' : '4.5'}
                className="fill-indigo-600 stroke-white stroke-2 transition-all dark:fill-indigo-400 dark:stroke-slate-900"
              />
              <text
                x={c.x}
                y={height + 6}
                textAnchor="middle"
                className="fill-slate-500 text-[9px] font-medium dark:fill-slate-400"
              >
                {c.label.length > 10 ? `${c.label.slice(0, 9)}…` : c.label}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}
