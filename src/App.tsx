import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { CHAPTERS, SLIDES, type Ctx } from './slides';
import { B2B_BASE, B2C_BASE, type B2BParams, type B2CParams } from './data';

const W = 1600;
const H = 900;

function indexFromHash() {
  const m = /^#slide-(\d+)$/.exec(location.hash);
  if (!m) return 0;
  const n = Number(m[1]) - 1;
  return n >= 0 && n < SLIDES.length ? n : 0;
}

export default function App() {
  const [i, setI] = useState(indexFromHash);
  const [step, setStep] = useState(0);
  const [b2c, setB2c] = useState<B2CParams>(B2C_BASE);
  const [b2b, setB2b] = useState<B2BParams>(B2B_BASE);
  const [scale, setScale] = useState(1);
  const [narrow, setNarrow] = useState(false);
  const viewport = useRef<HTMLDivElement>(null);

  const slide = SLIDES[i];
  const steps = slide.steps ?? 0;

  const go = useCallback((n: number, s = 0) => {
    const k = Math.max(0, Math.min(SLIDES.length - 1, n));
    setI(k);
    setStep(s);
    try { history.replaceState(null, '', `#slide-${k + 1}`); } catch { /* ignore */ }
  }, []);

  const next = useCallback(() => {
    if (step < steps) setStep(step + 1);
    else if (i < SLIDES.length - 1) go(i + 1);
  }, [step, steps, i, go]);

  const prev = useCallback(() => {
    if (step > 0) setStep(step - 1);
    else if (i > 0) go(i - 1, SLIDES[i - 1].steps ?? 0);
  }, [step, i, go]);

  const gotoId = useCallback((id: string) => {
    const k = SLIDES.findIndex((s) => s.id === id);
    if (k >= 0) go(k);
  }, [go]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
      if (['ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); next(); }
      else if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); prev(); }
      else if (e.key === 'Home') go(0);
      else if (e.key === 'End') go(SLIDES.length - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [next, prev, go]);

  useEffect(() => {
    const onHash = () => go(indexFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [go]);

  useLayoutEffect(() => {
    const el = viewport.current;
    if (!el) return;
    const fit = () => {
      const r = el.getBoundingClientRect();
      const isNarrow = window.innerWidth < 820;
      setNarrow(isNarrow);
      setScale(Math.min(r.width / W, r.height / H));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    window.addEventListener('resize', fit);
    return () => { ro.disconnect(); window.removeEventListener('resize', fit); };
  }, []);

  // swipe no celular
  const touch = useRef<number | null>(null);

  const ctx: Ctx = { step, b2c, setB2c, b2b, setB2b, goto: gotoId };
  const chapter = CHAPTERS.find((c) => c.id === slide.chapter)!;
  const chapterStart = (id: string) => SLIDES.findIndex((s) => s.chapter === id);
  const isDark = slide.kind === 'cover' || slide.kind === 'sep';

  return (
    <div className={'app' + (narrow ? ' is-narrow' : '')}>
      <header className="topbar">
        <div className="brand"><b>V4</b><span>Company</span><i>×</i><span className="li">Líric</span></div>
        <nav className="chapters" aria-label="Movimentos">
          {CHAPTERS.map((c) => (
            <button type="button" key={c.id} className={c.id === slide.chapter ? 'on' : ''} onClick={() => go(chapterStart(c.id))} aria-current={c.id === slide.chapter ? 'true' : undefined}>
              {c.num && <span className="ch-n">{c.num}</span>}{c.name}
            </button>
          ))}
        </nav>
        <div className="counter">{String(i + 1).padStart(2, '0')} / {SLIDES.length}</div>
      </header>

      <main
        className="viewport"
        ref={viewport}
        onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => {
          if (touch.current === null) return;
          const dx = e.changedTouches[0].clientX - touch.current;
          touch.current = null;
          if (Math.abs(dx) > 60) { if (dx < 0) next(); else prev(); }
        }}
      >
        <div
          className={'stage' + (isDark ? ' dark' : '')}
          style={narrow ? undefined : { width: W, height: H, transform: `translate(-50%, -50%) scale(${scale})` }}
        >
          <div className="slide" key={slide.id} data-chapter={slide.chapter}>
            {slide.render(ctx)}
          </div>
          <div className="stage-foot">
            <span>{chapter.num ? `Movimento ${chapter.num} · ${chapter.name}` : chapter.name}</span>
            {steps > 0 && <span className="steps-hint">{step < steps ? `Avance para revelar · ${step}/${steps}` : `${steps}/${steps}`}</span>}
          </div>
        </div>
      </main>

      <footer className="navbar">
        <button type="button" className="nav-btn" onClick={prev} disabled={i === 0 && step === 0} aria-label="Anterior">←</button>
        <div className="progress" aria-hidden="true">
          {SLIDES.map((s, k) => (
            <button
              type="button"
              tabIndex={-1}
              key={s.id}
              className={'pg' + (k === i ? ' on' : k < i ? ' done' : '') + (k > 0 && SLIDES[k - 1].chapter !== s.chapter ? ' gap' : '')}
              onClick={() => go(k)}
              title={`Slide ${k + 1}`}
            />
          ))}
        </div>
        <button type="button" className="nav-btn primary" onClick={next} disabled={i === SLIDES.length - 1 && step >= steps} aria-label="Próximo">→</button>
      </footer>
    </div>
  );
}
