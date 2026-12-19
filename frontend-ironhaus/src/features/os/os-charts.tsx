"use client";

export function GoldLineChart({
  values,
  labels,
  color = "#e0c28c",
}: {
  values: number[];
  labels?: string[];
  color?: string;
}) {
  const safeValues = values.length > 1 ? values : [0, ...values];
  const maxVal = Math.max(1, ...safeValues);
  const points = safeValues
    .map((v, i) => `${(i / (safeValues.length - 1)) * 100},${96 - (v / maxVal) * 86}`)
    .join(" ");
  const area = `0,100 ${points} 100,100`;
  const gradId = `ih-grad-${color.replace("#", "")}`;

  return (
    <div>
      <div className="relative h-44 w-full overflow-hidden" role="img" aria-label="Trend chart">
        <div className="absolute inset-0 flex flex-col justify-between">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="border-t border-dashed border-white/10" />
          ))}
        </div>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="relative h-full w-full overflow-visible">
          <defs>
            <linearGradient id={gradId} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.28" />
              <stop offset="100%" stopColor={color} stopOpacity="0" />
            </linearGradient>
          </defs>
          <polygon points={area} fill={`url(#${gradId})`} />
          <polyline
            points={points}
            fill="none"
            stroke={color}
            strokeWidth="2.2"
            vectorEffect="non-scaling-stroke"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {safeValues.map((v, i) => (
            <circle
              key={`${i}-${v}`}
              cx={(i / (safeValues.length - 1)) * 100}
              cy={96 - (v / maxVal) * 86}
              r="1.4"
              fill="#0e1014"
              stroke={color}
              strokeWidth="1.2"
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </svg>
      </div>
      {labels && labels.length > 0 && (
        <div className="mt-2 flex justify-between font-mono text-[9px] uppercase text-mist">
          {labels.map((l) => (
            <span key={l}>{l}</span>
          ))}
        </div>
      )}
    </div>
  );
}

export function GoldBarChart({
  values,
  labels,
}: {
  values: number[];
  labels: string[];
}) {
  const maxVal = Math.max(1, ...values);
  return (
    <div className="flex h-44 items-end justify-between gap-2 pt-4">
      {values.map((value, index) => (
        <div key={`${labels[index]}-${index}`} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
          <div className="flex w-full flex-1 items-end">
            <span
              className={`w-full rounded-t-md transition-all ${
                index === values.length - 1
                  ? "bg-gold"
                  : "bg-gold/25 hover:bg-gold/55"
              }`}
              style={{ height: `${Math.max(8, (value / maxVal) * 100)}%` }}
            />
          </div>
          <span className="font-mono text-[9px] uppercase text-mist">{labels[index]}</span>
        </div>
      ))}
    </div>
  );
}
