import { useEffect, useState, type ReactNode } from 'react';

export type LegendItem = { name: string; color: string; kind?: 'box' | 'line' | 'dash' };

export function Legend({ items, note }: { items: LegendItem[]; note?: string }) {
  return (
    <div className="legend" role="list" aria-label="Legenda do gráfico">
      {items.map((it) => (
        <div className="legend-item" role="listitem" key={it.name}>
          {it.kind === 'dash' ? (
            <span className="legend-dash" style={{ borderColor: it.color }} />
          ) : (
            <span className="legend-sw" style={{ background: it.color }} />
          )}
          <span>{it.name}</span>
        </div>
      ))}
      {note && <span className="legend-note">{note}</span>}
    </div>
  );
}

function useMounted() {
  const [m, setM] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setM(true));
    return () => cancelAnimationFrame(id);
  }, []);
  return m;
}

export type HBarRow = { label: ReactNode; value: number; display: string; color: string; strong?: boolean; extra?: string };

export function HBars({ rows, max, labelWidth = 220 }: { rows: HBarRow[]; max?: number; labelWidth?: number }) {
  const mounted = useMounted();
  const m = max ?? Math.max(...rows.map((r) => r.value));
  return (
    <div className="hbars">
      {rows.map((r, i) => (
        <div className="hbar-row" key={i} style={{ gridTemplateColumns: `${labelWidth}px 1fr` }}>
          <div className={'hbar-label' + (r.strong ? ' strong' : '')}>{r.label}</div>
          <div className="hbar-track">
            <div
              className="hbar-fill"
              style={{
                width: mounted ? `${Math.max(0.6, (r.value / m) * 100)}%` : '0%',
                background: r.color,
                transitionDelay: `${i * 60}ms`,
              }}
            />
            <span className={'hbar-val' + (r.strong ? ' strong' : '')}>
              {r.display}
              {r.extra && <em>{r.extra}</em>}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

export type Series = { name: string; color: string; values: number[] };

export function StackedCols({
  labels, series, height = 360, target, targetLabel, fmt, highlight,
}: {
  labels: string[]; series: Series[]; height?: number; target?: number; targetLabel?: string;
  fmt: (v: number) => string; highlight?: (total: number) => boolean;
}) {
  const mounted = useMounted();
  const [hover, setHover] = useState<number | null>(null);
  const totals = labels.map((_, i) => series.reduce((a, s) => a + s.values[i], 0));
  const maxV = Math.max(...totals, target ?? 0) * 1.12;
  return (
    <div className="cols" style={{ height }} onMouseLeave={() => setHover(null)}>
      <div className="cols-plot">
        {[0.25, 0.5, 0.75].map((g) => (
          <div key={g} className="cols-grid" style={{ bottom: `${g * 100}%` }} />
        ))}
        {target !== undefined && (
          <div className="cols-target" style={{ bottom: `${(target / maxV) * 100}%` }}>
            <span>{targetLabel}</span>
          </div>
        )}
        {labels.map((lab, i) => {
          const tot = totals[i];
          const hl = highlight?.(tot);
          return (
            <div
              className={'col' + (hover === i ? ' is-hover' : '')}
              key={lab}
              onMouseEnter={() => setHover(i)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
              tabIndex={0}
              aria-label={`${lab}: ${fmt(tot)}`}
            >
              <div className={'col-total' + (hl ? ' hl' : '')}>{fmt(tot)}</div>
              <div className="col-stack" style={{ height: mounted ? `${(tot / maxV) * 100}%` : '0%', transitionDelay: `${i * 45}ms` }}>
                {[...series].reverse().map((s) => (
                  <div key={s.name} style={{ flexGrow: s.values[i], background: s.color }} />
                ))}
              </div>
              {hover === i && (
                <div className={'col-tip' + (i > labels.length - 4 ? ' left' : '')}>
                  <b>{lab}</b>
                  {series.map((s) => (
                    <span key={s.name}>
                      <i style={{ background: s.color }} />
                      {s.name}: {fmt(s.values[i])}
                    </span>
                  ))}
                  <span className="tip-total">Total: {fmt(tot)}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div className="cols-axis">
        {labels.map((l) => (
          <span key={l}>{l}</span>
        ))}
      </div>
    </div>
  );
}

export function Range({
  id, label, value, min, max, step, onChange, fmt,
}: { id: string; label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; fmt: (v: number) => string }) {
  const pctPos = ((value - min) / (max - min)) * 100;
  return (
    <label className="range" htmlFor={id}>
      <span className="range-top">
        <span>{label}</span>
        <b>{fmt(value)}</b>
      </span>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ ['--p' as string]: `${pctPos}%` }}
        onKeyDown={(e) => e.stopPropagation()}
      />
    </label>
  );
}
