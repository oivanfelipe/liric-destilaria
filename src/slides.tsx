import { useState, type ReactNode } from 'react';
import { HBars, Legend, Range, StackedCols } from './charts';
import {
  B2B_BASE, B2C_BASE, MONTHS, brl, brlMi, brlMil, margemPedido, n0, n1, pct, projectB2B, projectB2C,
  type B2BParams, type B2CParams,
} from './data';

export type ChapterId = 'abertura' | 'mercado' | 'marca' | 'b2c' | 'b2b' | 'final' | 'proposta';
export const CHAPTERS: { id: ChapterId; num: string; name: string }[] = [
  { id: 'abertura', num: '', name: 'Abertura' },
  { id: 'mercado', num: 'I', name: 'Mercado' },
  { id: 'marca', num: 'II', name: 'Marca' },
  { id: 'b2c', num: 'III', name: 'Frente B2C' },
  { id: 'b2b', num: 'IV', name: 'Frente B2B' },
  { id: 'final', num: 'V', name: 'Consolidado' },
  { id: 'proposta', num: 'VI', name: 'Proposta' },
];

export type Ctx = {
  step: number;
  b2c: B2CParams; setB2c: (p: B2CParams) => void;
  b2b: B2BParams; setB2b: (p: B2BParams) => void;
  goto: (id: string) => void;
};
export type SlideDef = { id: string; chapter: ChapterId; kind?: 'cover' | 'sep'; steps?: number; render: (c: Ctx) => ReactNode };

const C = {
  red: 'var(--red)', redDeep: 'var(--red-deep)', bone: 'var(--bone)', brass: 'var(--brass)', mute: 'var(--mute)', line: 'var(--line-2)',
};

function Frame({ kicker, title, lede, src, children }: { kicker: string; title: ReactNode; lede?: ReactNode; src?: ReactNode; children: ReactNode }) {
  return (
    <div className="frame">
      <header className="frame-head">
        <p className="kicker">{kicker}</p>
        <h2>{title}</h2>
        {lede && <p className="lede">{lede}</p>}
      </header>
      <div className="frame-body">{children}</div>
      {src && (
        <footer className="src-foot">
          <span>Fonte</span>
          <p>{src}</p>
        </footer>
      )}
    </div>
  );
}

function R({ i, step, children, className = '' }: { i: number; step: number; children: ReactNode; className?: string }) {
  return <div className={`reveal ${step > i ? 'on' : ''} ${className}`}>{children}</div>;
}

function Staff() {
  return (
    <svg className="staff" viewBox="0 0 1600 120" preserveAspectRatio="none" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((k) => (
        <line key={k} x1="0" x2="1600" y1={20 + k * 20} y2={20 + k * 20} stroke="currentColor" strokeWidth="1" />
      ))}
    </svg>
  );
}

function Sep({ num, title, sub, items }: { num: string; title: ReactNode; sub: string; items: string[] }) {
  return (
    <div className="sep">
      <Staff />
      <p className="sep-num">Movimento {num}</p>
      <h1>{title}</h1>
      <p className="sep-sub">{sub}</p>
      <ol className="sep-list">
        {items.map((t) => <li key={t}>{t}</li>)}
      </ol>
    </div>
  );
}

function Stat({ n, label, src, accent }: { n: ReactNode; label: string; src?: string; accent?: boolean }) {
  return (
    <div className={'stat' + (accent ? ' accent' : '')}>
      <p className="stat-n">{n}</p>
      <p className="stat-l">{label}</p>
      {src && <p className="stat-s">{src}</p>}
    </div>
  );
}

function Tag({ kind }: { kind: 'fato' | 'hipotese' }) {
  return <span className={'tag ' + kind}>{kind === 'fato' ? 'Fato observado' : 'Hipótese'}</span>;
}

/* ---------- slides interativos ---------- */

function TamSlide() {
  const levels = [
    { k: 'TAM', name: 'Mercado total', what: 'Todo o gin vendido no Brasil', n: '17,5 milhões', v: '≈ R$1,05 bi por ano', rel: '13,1 milhões de litros', cls: 'tam-l1' },
    { k: 'SAM', name: 'Mercado endereçável', what: 'Gin premium, de R$100 ou mais por garrafa', n: '2,6 milhões', v: '≈ R$340 mi por ano', rel: '15% do TAM', cls: 'tam-l2' },
    { k: 'SOM', name: 'Meta da Líric', what: '2.000 garrafas por mês, no 1º ano', n: '24 mil', v: '≈ R$3 mi por ano', rel: '0,9% do SAM', cls: 'tam-l3' },
  ];
  return (
    <Frame
      kicker="I · Mercado · Dimensionamento"
      title={<>A meta da Líric é <span className="hl">0,9%</span> do gin premium</>}
      lede="Garrafas de 750 ml por ano, do mercado total à meta. Cada nível está contido no anterior."
      src="Euromonitor (volume de 13,1 milhões de litros) · Scanntech (participação das marcas premium em unidades) · preços médios estimados pela V4"
    >
      <div className="tamv">
        {levels.map((l, i) => (
          <div className={'tamv-row ' + l.cls} key={l.k}>
            <div className="tamv-bar" style={{ width: `${[100, 62, 28][i]}%` }}>
              <span className="tamv-k">{l.k}</span>
              <span className="tamv-name">{l.name}</span>
            </div>
            <div className="tamv-info">
              <p className="tamv-n">{l.n} <small>garrafas/ano</small></p>
              <p className="mute">{l.what} · {l.v}</p>
              <span className="chip">{l.rel}</span>
            </div>
          </div>
        ))}
      </div>
      <p className="note">Barras fora de escala para leitura. Em proporção real, a meta equivale a 9 de cada 1.000 garrafas premium vendidas no país.</p>
    </Frame>
  );
}

function EconomicsSlide({ c }: { c: Ctx }) {
  const rows = [
    {
      tag: 'Hoje', title: '1 garrafa avulsa', price: 100,
      parts: [{ k: 'Impostos', v: 25 }, { k: 'Produto', v: 36 }, { k: 'Embalagem', v: 0 }, { k: 'Frete', v: 20 }, { k: 'Gateway', v: 5 }],
      sobra: 14, cac: 'CAC máximo: R$14',
    },
    {
      tag: 'Proposta', title: 'Kit com 1,6 garrafa em média', price: 220,
      parts: [{ k: 'Impostos', v: 55 }, { k: 'Produto', v: 57.6 }, { k: 'Embalagem', v: 12 }, { k: 'Frete', v: 20 }, { k: 'Gateway', v: 11 }],
      sobra: 64.4, cac: 'CAC máximo: R$64, ou R$90 com recompra',
    },
  ];
  const colors: Record<string, string> = { Impostos: '#6E655D', Produto: C.bone, Embalagem: C.brass, Frete: '#8F857A', Gateway: '#4E4741' };
  return (
    <Frame
      kicker="III · B2C · 1. Oferta · Economia por pedido"
      title={<>Garrafa avulsa não paga mídia. <span className="hl">Kit paga.</span></>}
      lede="Comparação de dois pedidos: como a Líric vende hoje e o que propomos. Avance para ver cada etapa."
      src="Custo de R$36 por garrafa informado pelo cliente · impostos de 25%, gateway de 5%, frete e embalagem estimados pela V4"
    >
      <Legend items={[
        { name: 'Impostos (25%)', color: colors.Impostos }, { name: 'Produto (R$36/garrafa)', color: colors.Produto },
        { name: 'Embalagem do kit', color: colors.Embalagem }, { name: 'Frete subsidiado', color: colors.Frete },
        { name: 'Gateway e plataforma (5%)', color: colors.Gateway }, { name: 'Sobra para pagar mídia', color: C.red },
      ]} />
      <div className="econ2">
        {rows.map((r, i) => (
          <R i={i - 1} step={c.step} key={r.tag} className="econ2-row">
            <div className="econ2-lab">
              <span className={'owner-tag ' + (i === 0 ? 'tag-now' : 'tag-new')}>{r.tag}</span>
              <h3>{r.title}</h3>
              <p className="mute">Pedido de {brl(r.price)}</p>
            </div>
            <div className="econ2-bar" style={{ width: `${(r.price / 220) * 100}%` }}>
              {r.parts.filter((p) => p.v > 0).map((p) => (
                <div key={p.k} style={{ flexGrow: p.v, background: colors[p.k] }}>{p.v >= 20 && <span>{brl(p.v)}</span>}</div>
              ))}
              <div style={{ flexGrow: r.sobra, background: C.red }}><span className="w">{brl(r.sobra)}</span></div>
            </div>
            <div className="econ2-out">
              <p className={'mid ' + (i === 0 ? 'neg' : 'pos')}>{brl(r.sobra)}</p>
              <p className="mute">{r.cac}</p>
            </div>
          </R>
        ))}
      </div>
      <R i={1} step={c.step} className="panel econ2-prop">
        <p className="mono-l">O que propomos</p>
        <div className="econ2-prop-grid">
          <p>O e-commerce adquire clientes vendendo <b>kits</b>, com ticket-alvo de R$220. A garrafa avulsa sobe para R$129 a R$149 e passa a ser o produto de <b>recompra</b>, vendido pelo CRM sem custo de mídia.</p>
          <div className="chips">
            <span className="chip">Kit Presente · R$219</span>
            <span className="chip">Ritual Negroni · R$239</span>
            <span className="chip">Duo Sinfonia · R$259</span>
            <span className="chip">Avulsa · R$129 a R$149</span>
          </div>
        </div>
      </R>
    </Frame>
  );
}

function InfluSlide() {
  const [vendas, setVendas] = useState(40);
  const porVenda = 220 * 0.9 * 0.15;
  const bonus = vendas >= 80 ? 1000 : vendas >= 30 ? 300 : 0;
  const ganho = vendas * porVenda + bonus;
  return (
    <Frame
      kicker="III · B2C · 2. Aquisição · Influenciadores"
      title="Orquestra Líric: criadores pagos por venda" src="Modelo V4 · regras do CONAR para publicidade de bebidas alcoólicas"
      lede="Programa de afiliados para bartenders, criadores de drinks e perfis de perfume. Simule o ganho mensal de um criador."
    >
      <div className="g2 wide-left">
        <table className="tbl">
          <thead><tr><th>Mecanismo</th><th>Valor</th></tr></thead>
          <tbody>
            <tr className="row-hl"><td>Comissão por venda no cupom</td><td>15% do pedido</td></tr>
            <tr><td>Desconto para o seguidor</td><td>10% no 1º pedido</td></tr>
            <tr><td>Bônus com 30 vendas no mês</td><td>R$300</td></tr>
            <tr><td>Bônus com 80 vendas no mês</td><td>R$1.000 e kit exclusivo</td></tr>
            <tr><td>Compra própria no site</td><td>30% de desconto</td></tr>
            <tr><td>Kit de entrada</td><td>Enviado sem custo</td></tr>
          </tbody>
        </table>
        <div className="panel sim">
          <p className="mono-l">Simulador do criador</p>
          <Range id="infl-vendas" label="Vendas no mês com o cupom" value={vendas} min={5} max={150} step={5} onChange={setVendas} fmt={(v) => `${v} vendas`} />
          <div className="sim-out">
            <div><p className="mute">Comissão</p><p className="mid">{brl(vendas * porVenda)}</p></div>
            <div><p className="mute">Bônus</p><p className="mid">{brl(bonus)}</p></div>
            <div><p className="mute">Ganho no mês</p><p className="big red">{brl(ganho)}</p></div>
          </div>
          <p className="mute small">Base: pedido médio de R$220 com 10% de desconto do seguidor, R$29,70 por venda. Meta: 60 criadores ativos até o 6º mês.</p>
        </div>
      </div>
    </Frame>
  );
}

function B2CProjSlide({ c }: { c: Ctx }) {
  const p = c.b2c;
  const r = projectB2C(p);
  const set = (k: keyof B2CParams) => (v: number) => c.setB2c({ ...p, [k]: v });
  const changed = JSON.stringify(p) !== JSON.stringify(B2C_BASE);
  return (
    <Frame
      kicker="III · B2C · 4. Resultado · Projeção de 12 meses"
      title={<>{n1(r.total.garrafas / 1000)} mil garrafas e {brlMi(r.total.receita)} no primeiro ano</>}
      lede="Simulador do e-commerce. As premissas mudam o gráfico, os totais e o consolidado." src="Modelo V4 com as premissas do slide anterior · lançamento em fevereiro de 2027"
    >
      <div className="proj">
        <div className="proj-chart">
          <Legend items={[{ name: 'Garrafas de pedidos novos', color: C.bone }, { name: 'Garrafas de recompra', color: C.red }]} note="Passe o mouse para ver o mês" />
          <StackedCols
            labels={MONTHS}
            series={[
              { name: 'Novos', color: C.bone, values: r.rows.map((x) => x.novos * 1.6) },
              { name: 'Recompra', color: C.red, values: r.rows.map((x) => x.recompra * 1.6) },
            ]}
            height={300}
            fmt={n0}
          />
          <div className="kpis">
            <div><p className="mute">Mídia no ano</p><p className="mid">{brlMil(r.total.midia)}</p></div>
            <div><p className="mute">Pedidos</p><p className="mid">{n0(r.total.pedidos)}</p></div>
            <div><p className="mute">Receita / mídia</p><p className="mid">{n1(r.total.receita / r.total.midia)}×</p></div>
            <div><p className="mute">Margem após mídia</p><p className={'mid ' + (r.total.margem < 0 ? 'neg' : 'pos')}>{brlMil(r.total.margem)}</p></div>
          </div>
        </div>
        <div className="panel sim">
          <p className="mono-l">Premissas</p>
          <Range id="b2c-ticket" label="Ticket por pedido" value={p.ticket} min={150} max={300} step={5} onChange={set('ticket')} fmt={brl} />
          <Range id="b2c-conv" label="Conversão do site" value={p.conv} min={1} max={4} step={0.1} onChange={set('conv')} fmt={(v) => pct(v, 1)} />
          <Range id="b2c-rec" label="Recompra em 60 dias" value={p.recompra} min={5} max={40} step={1} onChange={set('recompra')} fmt={(v) => v + '%'} />
          <Range id="b2c-midia" label="Verba de mídia vs. base" value={p.midia} min={0.5} max={2} step={0.1} onChange={set('midia')} fmt={(v) => n1(v) + '×'} />
          <p className="mute small">Margem por pedido: {brl(margemPedido(p.ticket))}. Verba maior tem retorno decrescente.</p>
          <button type="button" className="btn-ghost" disabled={!changed} onClick={() => c.setB2c(B2C_BASE)}>Restaurar cenário base</button>
        </div>
      </div>
    </Frame>
  );
}

function B2BProjSlide({ c }: { c: Ctx }) {
  const p = c.b2b;
  const r = projectB2B(p);
  const set = (k: keyof B2BParams) => (v: number) => c.setB2b({ ...p, [k]: v });
  const changed = JSON.stringify(p) !== JSON.stringify(B2B_BASE);
  const s = r.steady;
  const funnel = [
    { k: 'Contatos', v: s.contatos, c: C.bone },
    { k: 'Respostas', v: s.respostas, c: '#B9AFA3' },
    { k: 'Qualificados', v: s.qualificados, c: C.red },
    { k: 'Contratos', v: s.contratos, c: C.redDeep },
  ];
  return (
    <Frame
      kicker="IV · Frente B2B · Funil e projeção"
      title={<>{n0(r.total.contratos)} contratos e {n1(r.total.garrafas / 1000)} mil garrafas no ano</>}
      lede="Simulador do outbound com IA SDR. As taxas são premissas de mercado, a calibrar nas 4 primeiras semanas." src="Taxas de referência de outbound B2B · modelo V4"
    >
      <div className="proj">
        <div className="proj-chart">
          <div className="funnel">
            {funnel.map((f, i) => (
              <div className="funnel-row" key={f.k}>
                <div className="funnel-bar" style={{ width: `${Math.max(14, 100 - i * 24)}%`, background: f.c, color: i < 2 ? 'var(--ink)' : 'var(--bone)' }}>
                  <span>{f.k}</span><b>{n0(f.v)}</b>
                </div>
                <span className="funnel-rate">{i === 0 ? 'por mês' : pct((f.v / funnel[i - 1].v) * 100)}</span>
              </div>
            ))}
          </div>
          <Legend items={[{ name: 'Garrafas via outbound', color: C.red }, { name: 'Garrafas via inbound', color: C.brass }]} />
          <StackedCols
            labels={MONTHS}
            series={[
              { name: 'Outbound', color: C.red, values: r.rows.map((x) => x.garrafasOut) },
              { name: 'Inbound', color: C.brass, values: r.rows.map((x) => x.garrafasIn) },
            ]}
            height={200}
            fmt={n0}
          />
        </div>
        <div className="panel sim">
          <p className="mono-l">Premissas do outbound</p>
          <Range id="b2b-cont" label="Contatos abordados por mês" value={p.contatos} min={500} max={4000} step={100} onChange={set('contatos')} fmt={n0} />
          <Range id="b2b-resp" label="Taxa de resposta" value={p.resposta} min={1} max={10} step={0.5} onChange={set('resposta')} fmt={(v) => pct(v, 1)} />
          <Range id="b2b-qual" label="Qualificação" value={p.qualif} min={20} max={70} step={5} onChange={set('qualif')} fmt={(v) => v + '%'} />
          <Range id="b2b-fech" label="Fechamento" value={p.fechamento} min={10} max={50} step={5} onChange={set('fechamento')} fmt={(v) => v + '%'} />
          <Range id="b2b-gar" label="Garrafas por contrato" value={p.garrafas} min={20} max={200} step={10} onChange={set('garrafas')} fmt={n0} />
          <div className="sim-out two">
            <div><p className="mute">Receita B2B</p><p className="mid">{brlMil(r.total.receita)}</p></div>
            <div><p className="mute">Margem antes da comissão V4</p><p className="mid pos">{brlMil(r.total.margem)}</p></div>
          </div>
          <button type="button" className="btn-ghost" disabled={!changed} onClick={() => c.setB2b(B2B_BASE)}>Restaurar cenário base</button>
        </div>
      </div>
    </Frame>
  );
}

function ConsolidadoSlide({ c }: { c: Ctx }) {
  const a = projectB2C(c.b2c);
  const b = projectB2B(c.b2b);
  const tot = a.rows.map((x, i) => x.garrafas + b.rows[i].garrafas);
  const hit = tot.findIndex((t) => t >= 2000);
  const anyChange = JSON.stringify(c.b2c) !== JSON.stringify(B2C_BASE) || JSON.stringify(c.b2b) !== JSON.stringify(B2B_BASE);
  return (
    <Frame
      kicker="V · Consolidado"
      title={hit >= 0 ? <>A meta de 2.000 garrafas chega em <span className="hl">{MONTHS[hit].toLowerCase()}</span>, o {hit + 1}º mês</> : <>Neste cenário a meta de 2.000 garrafas não é atingida</>}
      src="Modelo V4 · B2C e B2B somados" lede={<>Garrafas por mês e frente: {n1((a.total.garrafas + b.total.garrafas) / 1000)} mil no ano e {brlMi(a.total.receita + b.total.receita)} de receita. {anyChange ? 'Cenário ajustado nos simuladores.' : 'Cenário base.'}</>}
    >
      <Legend items={[{ name: 'B2C · e-commerce', color: C.bone }, { name: 'B2B · corporativo', color: C.red }, { name: 'Meta de 2.000 por mês', color: 'var(--brass)', kind: 'dash' }]} note="Passe o mouse para ver o mês" />
      <StackedCols
        labels={MONTHS}
        series={[
          { name: 'B2C', color: C.bone, values: a.rows.map((x) => x.garrafas) },
          { name: 'B2B', color: C.red, values: b.rows.map((x) => x.garrafas) },
        ]}
        height={400}
        target={2000}
        targetLabel="Meta 2.000"
        fmt={n0}
        highlight={(t) => t >= 2000}
      />
    </Frame>
  );
}

function ProposalSlide({ c }: { c: Ctx }) {
  const on = c.step >= 1;
  return (
    <Frame
      kicker="VI · Proposta · Investimento"
      title={<>Com 12 meses de compromisso, o mensal cai de R$14 mil para <span className="hl">R$10 mil</span></>}
      lede="A implementação é a mesma nas duas condições. Avance para ver a condição de 12 meses."
    >
      <div className="prop">
        <div className="tbl-wrap">
          <table className="tbl">
            <thead><tr><th>Escopo</th><th>Entregas</th><th className="r">Investimento</th></tr></thead>
            <tbody>
              <tr><td><b>Implementação</b></td><td>E-commerce com CRM integrado e régua de recompra</td><td className="r">R$12.000 <span className="mute">em 3× de R$4.000</span></td></tr>
              <tr><td><b>Performance</b></td><td>Gestão de tráfego (Google e Meta) e designer de performance</td><td className="r">R$10.000/mês</td></tr>
              <tr><td><b>Social media</b></td><td>Conteúdo e gestão das redes da Líric</td><td className="r">R$4.000/mês</td></tr>
              <tr className="row-hl"><td><b>Total recorrente</b></td><td>Performance e social media</td><td className="r"><b>R$14.000/mês</b></td></tr>
            </tbody>
          </table>
        </div>
        <div className="plans">
          <div className={'plan-card' + (on ? ' dim' : '')}>
            <p className="mono-l">Mensal, sem fidelidade</p>
            <p className="plan-n">R$14 mil<small>/mês</small></p>
            <p className="mute">Performance R$10 mil e social media R$4 mil</p>
            <p className="mute">Mais implementação de R$12 mil em 3×</p>
            <p className="plan-y">Primeiros 12 meses: R$180 mil</p>
          </div>
          <div className={'plan-card hero reveal' + (on ? ' on' : '')}>
            <p className="mono-l">Compromisso de 12 meses</p>
            <p className="plan-n red">R$10 mil<small>/mês</small></p>
            <p>Performance e social media incluídos</p>
            <p className="mute">Mesma implementação de R$12 mil em 3×</p>
            <p className="plan-y">Primeiros 12 meses: R$132 mil · <b className="pos">economia de R$48 mil</b></p>
          </div>
        </div>
      </div>
      <p className="note">A operação B2B de outbound com IA SDR, listas, disparo e negociação é remunerada por comissão sobre a venda final, em condições à parte.</p>
    </Frame>
  );
}

/* ---------- roteiro ---------- */

export const SLIDES: SlideDef[] = [
  {
    id: 'capa', chapter: 'abertura', kind: 'cover',
    render: () => (
      <div className="cover">
        <Staff />
        <p className="cover-k">V4 Company · Plano de crescimento</p>
        <h1>Líric<br /><span className="red">Destilaria</span></h1>
        <p className="cover-sub">De 150 para 2.000 garrafas por mês: estudo de mercado e estratégia para o e-commerce B2C e os presentes corporativos B2B.</p>
        <div className="cover-foot">
          <span>Novembro de 2026</span>
          <span>Use ← → ou os botões para navegar</span>
        </div>
      </div>
    ),
  },
  {
    id: 'roteiro', chapter: 'abertura',
    render: (c) => (
      <Frame kicker="Roteiro" title="Seis movimentos, duas frentes independentes" lede="B2C e B2B têm economia, canais e metas próprios. Clique em um movimento para ir até ele.">
        <div className="agenda">
          {[
            { n: 'I', t: 'Mercado', d: 'Tamanho, players, demanda digital e TAM, SAM, SOM', id: 'sep-mercado' },
            { n: 'II', t: 'Marca', d: 'Produto, ativos e lacunas', id: 'sep-marca' },
            { n: 'III', t: 'Frente B2C', d: 'Oferta, aquisição, retenção e resultado', id: 'sep-b2c' },
            { n: 'IV', t: 'Frente B2B', d: 'Demanda, oferta, IA SDR, outbound e projeção', id: 'sep-b2b' },
            { n: 'V', t: 'Consolidado', d: 'Meta somada e próximos passos', id: 'consolidado' },
            { n: 'VI', t: 'Proposta', d: 'Escopo e investimento da V4', id: 'sep-proposta' },
          ].map((x) => (
            <button type="button" key={x.n} className={'agenda-row' + (x.n === 'III' || x.n === 'IV' ? ' front' : '')} onClick={() => c.goto(x.id)}>
              <span className="agenda-n">{x.n}</span><span className="agenda-t">{x.t}</span><span className="agenda-d">{x.d}</span><span className="agenda-go">Ir →</span>
            </button>
          ))}
        </div>
      </Frame>
    ),
  },

  /* I · Mercado */
  { id: 'sep-mercado', chapter: 'mercado', kind: 'sep', render: () => <Sep num="I" title="Mercado" sub="Onde está o valor no gin brasileiro e quanto a Líric precisa capturar." items={['Contexto', 'Players', 'Demanda digital', 'Concorrência no Meta', 'TAM, SAM, SOM']} /> },
  {
    id: 'big-numbers', chapter: 'mercado',
    render: () => (
      <Frame kicker="I · Mercado · Contexto" title="Categoria madura, com valor migrando para o topo" src="IWSR, via Revide e The Spirits Business · Euromonitor · Google Ads Keyword Planner" lede="O consumo de gin cresceu na década. O crescimento atual está no super premium.">
        <div className="g4">
          <Stat n="+200%" label="Consumo de gin no Brasil em 10 anos" src="IWSR, via Revide" accent />
          <Stat n="13,1 mi" label="Litros de gin consumidos por ano no país" src="Euromonitor" />
          <Stat n="+73%" label="Valor do gin prestige-plus ao ano no mundo, 2022 a 2025" src="IWSR, via The Spirits Business" />
          <Stat n="165 mil" label="Buscas mensais por “gin” no Google Brasil" src="Google Ads Keyword Planner" />
        </div>
        <p className="note">No mesmo período, gins standard e premium perderam volume e valor no mundo. Premium e acima somam menos de 10% do volume global.</p>
      </Frame>
    ),
  },
  {
    id: 'players', chapter: 'mercado',
    render: () => (
      <Frame kicker="I · Mercado · Players" title="Nenhuma marca nacional premium está no top 10" src="Scanntech, agosto de 2025, via ND+ e BHB Food · Revista Kdea 360" lede="Participação em unidades vendidas no varejo, agosto de 2025 (Scanntech).">
        <Legend items={[{ name: 'Volume barato', color: '#6E655D' }, { name: 'Premium importado', color: 'var(--bone)' }, { name: 'Premium nacional: ausente do top 10', color: 'var(--red)' }]} />
        <HBars
          labelWidth={240}
          rows={[
            { label: 'Intencion', value: 23, display: '23%', color: '#6E655D' },
            { label: 'Rocks', value: 19, display: '19%', color: '#6E655D' },
            { label: 'Eternity', value: 13, display: '13%', color: '#6E655D' },
            { label: 'Tanqueray', value: 10, display: '10%', color: C.bone },
            { label: 'Gordon’s', value: 7, display: '7%', color: C.bone },
            { label: 'Beefeater', value: 6, display: '6%', color: C.bone },
            { label: 'Apogee · Seagers', value: 3, display: '3% cada', color: '#6E655D' },
            { label: 'Bombay · Theros', value: 2, display: '2% cada', color: C.bone },
          ]}
        />
      </Frame>
    ),
  },
  {
    id: 'demanda-digital', chapter: 'mercado',
    render: () => (
      <Frame kicker="I · Mercado · Demanda digital" title="Existe demanda de busca, concentrada em kit, presente e marcas premium" lede="Buscas mensais no Google Brasil por tema e pelo nome das marcas. “gin”, sozinho, soma 165 mil buscas por mês." src="Google Ads Keyword Planner · Brasil · português · média de 12 meses · busca pela palavra, não necessariamente pela marca: “draco”, “yvy” e “liric” podem incluir outros assuntos">
        <div className="g2">
          <div className="stack">
            <p className="mono-l">Buscas por tema · cerca de 15 mil por mês</p>
            <Legend items={[{ name: 'Intenção de compra', color: C.red }, { name: 'Pesquisa de categoria', color: C.bone }]} />
            <HBars
              labelWidth={190}
              rows={[
                { label: 'Concorrentes premium', value: 5200, display: '5.200', color: C.red },
                { label: 'Kit e presente', value: 5000, display: '5.000', color: C.red },
                { label: 'Gin nacional e brasileiro', value: 4300, display: '4.300', color: C.bone },
                { label: 'Negroni pronto', value: 720, display: '720', color: C.red },
              ]}
            />
          </div>
          <div className="stack">
            <p className="mono-l">Buscas pelo nome da marca</p>
            <Legend items={[{ name: 'Concorrentes', color: C.bone }, { name: 'Líric*', color: C.red }]} />
            <HBars
              labelWidth={130}
              rows={[
                { label: 'Hendrick’s', value: 1900, display: '1.900', color: C.bone },
                { label: 'Amázzoni', value: 1600, display: '1.600', color: C.bone },
                { label: 'Draco', value: 1470, display: '1.470', color: C.bone },
                { label: 'Yvy', value: 1300, display: '1.300', color: C.bone },
                { label: 'Arapuru', value: 390, display: '390', color: C.bone },
                { label: 'Líric', value: 170, display: '170*', color: C.red, strong: true },
              ]}
            />
          </div>
        </div>
        <p className="note">* Termo “liric” isolado; “liric gin” e “gin liric” não têm volume mensurável. Marcas nacionais premium chegam a 1.300–1.600 buscas por mês.</p>
      </Frame>
    ),
  },
  {
    id: 'meta-mercado', chapter: 'mercado',
    render: () => (
      <Frame kicker="I · Mercado · Concorrência no digital" title="Poucas marcas de gin anunciam no Meta. As que anunciam vendem kit." src="Meta Ad Library, anúncios ativos no Brasil, novembro de 2026 · CPM e CPC: Trafius e Vini Ensina" lede="Anúncios ativos no Brasil na Meta Ad Library, novembro de 2026.">
        <div className="g4">
          {[
            { b: 'Draco Gin', h: 'Kit, Negroni e caixa de 6', t: 'Kit com taças e botânicos, Negroni pronto em pré-venda.', l: 'Modelo mais próximo da Líric', hl: true },
            { b: 'Seu Gin', h: 'Oferta direta', t: '“15% OFF + Frete Grátis”.', l: 'Frete pesa na decisão' },
            { b: 'Ivaí Gin', h: 'Storytelling', t: '“Siga o fluxo do rio”: origem e território.', l: 'Marca antes da oferta' },
            { b: 'Âmbroz Gin', h: 'Venda consultiva', t: '“Fale com um consultor” via WhatsApp.', l: 'Atalho para B2B' },
          ].map((x) => (
            <div className={'panel comp' + (x.hl ? ' hl' : '')} key={x.b}>
              <p className="mono-l">{x.b}</p>
              <h3>{x.h}</h3>
              <p className="mute">{x.t}</p>
              <span className={'chip ' + (x.hl ? 'pos' : '')}>{x.l}</span>
            </div>
          ))}
        </div>
        <div className="g3 mini">
          <p><b>R$15 a R$40</b> de CPM em campanhas de venda</p>
          <p><b>R$0,50 a R$1,50</b> de CPC em e-commerce</p>
          <p><b>~110</b> anúncios ativos para “gin artesanal”</p>
        </div>
      </Frame>
    ),
  },
  { id: 'tam', chapter: 'mercado', render: () => <TamSlide /> },

  /* II · Marca */
  { id: 'sep-marca', chapter: 'marca', kind: 'sep', render: () => <Sep num="II" title="A marca Líric" sub="O que já existe e o que falta para escalar." items={['Produto', 'Diagnóstico']} /> },
  {
    id: 'produto', chapter: 'marca',
    render: () => (
      <Frame kicker="II · Marca · Produto" title="Um gin desenvolvido por uma mestre perfumista" src="liric.com.br · Revista Degusta · Prêmio Recall 2025 · dados do cliente" lede="Perfil floral e botânico, linha inspirada em arte e música: “gin em estado de arte”.">
        <div className="g3 trio">
          {[
            { n: 'Melody', s: 'Gin · porta de entrada', d: 'Leve e vibrante', q: '“Um brinde à simplicidade sofisticada.”' },
            { n: 'Rhapsody', s: 'Gin · topo da linha', d: 'Intenso e marcante', q: '“Para momentos que merecem ser eternos.”' },
            { n: 'Tenor', s: 'Negroni pronto', d: 'Descansado em chips de carvalho', q: 'Ritual e presente prontos para servir.' },
          ].map((x) => (
            <div className="prod" key={x.n}>
              <p className="mono-l">{x.s}</p>
              <p className="prod-n">{x.n}</p>
              <p className="prod-d">{x.d}</p>
              <p className="mute">{x.q}</p>
            </div>
          ))}
        </div>
        <div className="chips">
          <span className="chip pos">Ouro em Branding · Prêmio Recall 2025</span>
          <span className="chip">150 garrafas por mês, 100% orgânico</span>
          <span className="chip">Ticket médio de R$100</span>
          <span className="chip neg">Sem e-commerce: venda via Mercado Livre</span>
        </div>
      </Frame>
    ),
  },
  {
    id: 'diagnostico', chapter: 'marca', steps: 4,
    render: (c) => (
      <Frame kicker="II · Marca · Diagnóstico" title="O gargalo é go-to-market, não produto" src="Google Ads Keyword Planner · liric.com.br · dados do cliente" lede="Quatro lacunas que a estratégia precisa resolver. Avance para revelar cada uma.">
        <div className="g2 gaps">
          {[
            { t: 'Canal', k: 'fato' as const, d: '100% da venda no Mercado Livre. Sem base própria de clientes, sem dados e sem controle de preço.' },
            { t: 'Demanda', k: 'fato' as const, d: 'A marca não tem volume de busca no Google. Amázzoni e Yvy têm de 1.300 a 1.600 buscas por mês.' },
            { t: 'Prova social', k: 'hipotese' as const, d: 'Pouca presença de bartenders, criadores e avaliações para sustentar preço premium.' },
            { t: 'Economia unitária', k: 'fato' as const, d: 'Garrafa avulsa a R$100 não deixa margem para pagar mídia paga.' },
          ].map((x, i) => (
            <R i={i} step={c.step} key={x.t} className="gap">
              <span className="gap-i">0{i + 1}</span>
              <div><h3>{x.t}</h3><Tag kind={x.k} /><p>{x.d}</p></div>
            </R>
          ))}
        </div>
      </Frame>
    ),
  },

  /* III · B2C */
  { id: 'sep-b2c', chapter: 'b2c', kind: 'sep', render: () => <Sep num="III" title={<>Frente B2C<br /><span className="red">e-commerce próprio</span></>} sub="Uma sequência em quatro blocos: o que vender, como trazer clientes, como fazê-los voltar e o resultado." items={['1. Oferta', '2. Aquisição', '3. Retenção', '4. Resultado']} /> },
  { id: 'economia', chapter: 'b2c', steps: 2, render: (c) => <EconomicsSlide c={c} /> },
  {
    id: 'preco', chapter: 'b2c',
    render: () => (
      <Frame kicker="III · B2C · 1. Oferta · Preço" title="R$100 posiciona a Líric abaixo dos concorrentes premium" src="Magalu · Meta Ad Library · dados do cliente · preços da Líric no Mercado Livre não acessados" lede="Preço por produto ou kit, em reais. Os preços da Líric no Mercado Livre não puderam ser lidos: usamos o ticket informado.">
        <Legend items={[{ name: 'Concorrência', color: C.bone }, { name: 'Líric hoje', color: C.red }, { name: 'Líric · proposta para o e-commerce', color: C.brass }]} />
        <HBars
          labelWidth={250}
          max={270}
          rows={[
            { label: 'Hendrick’s 750 ml', value: 216, display: 'R$160–216', color: C.bone, extra: 'Magalu' },
            { label: 'Kit Gin Piquiras', value: 220, display: 'R$220', color: C.bone, extra: 'Meta Ads' },
            { label: 'Líric hoje', value: 100, display: 'R$100', color: C.red, strong: true },
            { label: 'Melody avulso', value: 129, display: 'R$129', color: C.brass },
            { label: 'Rhapsody avulso', value: 149, display: 'R$149', color: C.brass },
            { label: 'Kit Presente', value: 219, display: 'R$219', color: C.brass, extra: 'gin, taças e caixa' },
            { label: 'Ritual Negroni', value: 239, display: 'R$239', color: C.brass, extra: 'Rhapsody e Tenor' },
            { label: 'Duo Sinfonia', value: 259, display: 'R$259', color: C.brass, extra: 'Melody e Rhapsody' },
          ]}
        />
      </Frame>
    ),
  },
  {
    id: 'motores', chapter: 'b2c', steps: 4,
    render: (c) => (
      <Frame kicker="III · B2C · 2. Aquisição · Visão geral" title="Com a oferta definida, quatro motores trazem e retêm clientes" lede="Cada motor tem uma função no funil do e-commerce. Avance para revelar.">
        <div className="g4">
          {[
            { n: 'Google Ads', d: 'Captura quem já procura gin, kit e presente.', b: 'Menor CPA', pos: true },
            { n: 'Meta Ads', d: 'Cria demanda com a história da perfumista.', b: 'Maior escala' },
            { n: 'Influenciadores', d: 'Bartenders e criadores como afiliados.', b: 'Pagos por venda', pos: true },
            { n: 'CRM', d: 'Recompra a cada 60 dias por e-mail e WhatsApp.', b: 'Sem custo de mídia', pos: true },
          ].map((x, i) => (
            <R i={i} step={c.step} key={x.n} className="motor">
              <span className="motor-i">0{i + 1}</span>
              <h3>{x.n}</h3>
              <p className="mute">{x.d}</p>
              <span className={'chip ' + (x.pos ? 'pos' : '')}>{x.b}</span>
            </R>
          ))}
        </div>
      </Frame>
    ),
  },
  {
    id: 'google-estr', chapter: 'b2c',
    render: () => (
      <Frame kicker="III · B2C · 2. Aquisição · Google Ads" title="Search e Shopping estruturados por intenção" src="Google Ads Keyword Planner · estimativas V4" lede="Seis campanhas com verba base de R$4.500 por mês; de R$7 mil a R$8 mil nos picos sazonais.">
        <div className="g2 wide-left">
          <div className="tbl-wrap">
            <table className="tbl">
              <thead><tr><th>Campanha</th><th>Palavras e público</th><th className="r">Verba</th><th>Papel</th></tr></thead>
              <tbody>
                <tr className="row-hl"><td><b>Kit e presente</b></td><td>kit gin, kit negroni, caixa de gin</td><td className="r">30%</td><td>Volume</td></tr>
                <tr><td><b>Shopping</b></td><td>feed de kits para “gin”</td><td className="r">30%</td><td>Escala</td></tr>
                <tr><td><b>Categoria</b></td><td>gin nacional, gin brasileiro</td><td className="r">15%</td><td>Posicionamento</td></tr>
                <tr><td><b>Conquista</b></td><td>hendricks, amazzoni, yvy, draco</td><td className="r">10%</td><td>Share</td></tr>
                <tr><td><b>Negroni Tenor</b></td><td>negroni pronto, kit negroni</td><td className="r">10%</td><td>Nicho</td></tr>
                <tr><td><b>Marca Líric</b></td><td>liric, líric gin</td><td className="r">5%</td><td>Proteção</td></tr>
              </tbody>
            </table>
          </div>
          <div className="stack">
            <Stat n="3.000" label="Cliques por mês a CPC médio de R$1,50" />
            <Stat n="3%" label="Conversão em busca de alta intenção" />
            <Stat n="R$50" label="CPA estimado" accent />
          </div>
        </div>
      </Frame>
    ),
  },
  {
    id: 'meta-funil', chapter: 'b2c',
    render: () => (
      <Frame kicker="III · B2C · 2. Aquisição · Meta Ads" title="Vender a sensação antes do produto" src="CPM de referência: Trafius e Vini Ensina · CPA estimado pela V4" lede="Divisão da verba e criativo por etapa. Verba de R$8 mil a R$30 mil por mês.">
        <div className="mfunnel">
          {[
            { k: 'Descoberta', p: 55, d: 'Vídeos com a perfumista: “do perfume à taça”, notas e ritual de servir.', c: C.bone, t: 'var(--ink)' },
            { k: 'Consideração', p: 25, d: 'Carrossel Melody, Rhapsody e Tenor, drinks do concurso e bartenders.', c: C.red, t: 'var(--bone)' },
            { k: 'Conversão', p: 20, d: 'Catálogo de kits, frete grátis acima de R$199 e remarketing de carrinho.', c: C.redDeep, t: 'var(--bone)' },
          ].map((x, i) => (
            <div className="mf-row" key={x.k}>
              <div className="mf-bar-wrap"><div className="mf-bar" style={{ width: `${100 - i * 26}%`, background: x.c, color: x.t }}><span>{x.k}</span><b>{x.p}% da verba</b></div></div>
              <p className="mute">{x.d}</p>
            </div>
          ))}
        </div>
        <div className="chips">
          <span className="chip neg">CPA no 1º mês: R$115</span>
          <span className="chip pos">CPA-alvo a partir do 7º mês: R$75</span>
          <span className="chip">Público 18+ e regras do CONAR</span>
        </div>
      </Frame>
    ),
  },
  { id: 'influenciadores', chapter: 'b2c', render: () => <InfluSlide /> },
  {
    id: 'concurso', chapter: 'b2c', steps: 4,
    render: (c) => (
      <Frame kicker="III · B2C · 2. Aquisição · Influenciadores" title="Concurso Sinfonia de Drinks" lede="Mecânica em quatro etapas. Avance para revelar.">
        <div className="steps">
          {[
            { t: 'Inscrição', d: 'Receita autoral com gin comprado no site, usando cupom.' },
            { t: 'Votação', d: 'Voto do público e júri com a perfumista.' },
            { t: 'Prêmio', d: 'R$5 mil para o drink vencedor.' },
            { t: 'Produto', d: 'O drink vira kit oficial com o nome do autor e 5% de royalty.' },
          ].map((x, i) => (
            <R i={i} step={c.step} key={x.t} className="stepc">
              <span className="motor-i">0{i + 1}</span>
              <h3>{x.t}</h3>
              <p className="mute">{x.d}</p>
            </R>
          ))}
        </div>
      </Frame>
    ),
  },
  {
    id: 'cultura', chapter: 'b2c',
    render: () => (
      <Frame kicker="III · B2C · 2. Aquisição · Ações de marca" title="Ações de marca sugeridas, fora da projeção" src="NeoFeed, sobre a crise do metanol de 2025" lede="Iniciativas para conteúdo, imprensa e percepção de preço.">
        <div className="g3 blocks">
          {[
            { t: 'Noites Líric', d: 'Jazz e música de câmara em galerias e hotéis boutique.', k: 'hipotese' as const },
            { t: 'Masterclass olfativa', d: 'A perfumista ensina a ler as notas do gin.', k: 'hipotese' as const },
            { t: 'Perfumaria de nicho', d: 'Kit co-branded de gin e fragrância.', k: 'hipotese' as const },
            { t: 'Playlists da linha', d: 'QR code na caixa com playlists Melody e Rhapsody.', k: 'hipotese' as const },
            { t: 'Edição de artista', d: 'Rótulo assinado, tiragem limitada e numerada.', k: 'hipotese' as const },
            { t: 'Lote rastreável', d: 'A crise do metanol abriu espaço para quem prova procedência.', k: 'fato' as const },
          ].map((x) => (
            <div className="block" key={x.t}><h3>{x.t}</h3><Tag kind={x.k} /><p className="mute">{x.d}</p></div>
          ))}
        </div>
      </Frame>
    ),
  },
  {
    id: 'crm', chapter: 'b2c',
    render: () => (
      <Frame kicker="III · B2C · 3. Retenção · CRM" title="Régua de relacionamento para recompra em 60 dias" src="Premissas de recompra da V4" lede="Disparos por e-mail e WhatsApp a partir do primeiro pedido.">
        <Legend items={[{ name: 'Relacionamento', color: C.bone }, { name: 'Disparo de recompra', color: C.red }]} />
        <div className="timeline">
          {[
            { d: 'D+0', t: 'Boas-vindas, receita do drink e playlist', r: false },
            { d: 'D+7', t: 'Ritual de servir e pedido de avaliação', r: false },
            { d: 'D+20', t: 'Convite ao concurso e novos drinks', r: false },
            { d: 'D+45', t: '“Seu Melody está acabando?” e cupom de 10%', r: true },
            { d: 'D+60', t: 'Kit complementar: Rhapsody ou Tenor', r: true },
          ].map((x) => (
            <div className={'tl' + (x.r ? ' r' : '')} key={x.d}><span className="tl-dot" /><b>{x.d}</b><p>{x.t}</p></div>
          ))}
        </div>
        <div className="chips">
          <span className="chip pos">22% recompram em 60 dias</span>
          <span className="chip">Mais 12% em 120 e 8% em 180 dias</span>
          <span className="chip pos">34% dos pedidos vêm da recompra no 12º mês</span>
          <span className="chip">Clube Líric trimestral no 2º semestre</span>
        </div>
      </Frame>
    ),
  },
  {
    id: 'premissas', chapter: 'b2c',
    render: () => (
      <Frame kicker="III · B2C · 4. Resultado · Premissas" title="Premissas do cenário base" src="Prax Analytics 2025 · NuvemCommerce 2026 · Trafius · Google Ads Keyword Planner" lede="Benchmarks de mercado aplicados a um e-commerce novo, lançado em fevereiro de 2027.">
        <div className="tbl-wrap">
          <table className="tbl">
            <thead><tr><th>Métrica</th><th>Premissa</th><th>Referência</th></tr></thead>
            <tbody>
              <tr><td>Ticket por pedido</td><td><b>R$220 · 1,6 garrafa</b></td><td>Mix de kits proposto</td></tr>
              <tr><td>Conversão do site</td><td><b>2% a 3%</b></td><td>Prax 3,3% em alimentos e bebidas · Nuvemshop 1,2% a 2,0%</td></tr>
              <tr><td>Meta Ads</td><td><b>CPA de R$115 a R$75</b></td><td>CPM de R$15 a R$40 no Brasil</td></tr>
              <tr><td>Google Ads</td><td><b>CPA de R$50</b></td><td>CPC de R$1,50 e conversão de 3%</td></tr>
              <tr><td>Afiliados</td><td><b>De 15 a 220 pedidos/mês</b></td><td>60 criadores ativos no 6º mês</td></tr>
              <tr><td>Orgânico</td><td><b>De 60 a 130 pedidos/mês</b></td><td>Base atual migrando para o site</td></tr>
              <tr className="row-hl"><td>Recompra</td><td><b>22% em 60 dias</b></td><td>Mais 12% em 120 e 8% em 180 dias</td></tr>
            </tbody>
          </table>
        </div>
      </Frame>
    ),
  },
  { id: 'projecao-b2c', chapter: 'b2c', render: (c) => <B2CProjSlide c={c} /> },

  /* IV · B2B */
  { id: 'sep-b2b', chapter: 'b2b', kind: 'sep', render: () => <Sep num="IV" title={<>Frente B2B<br /><span className="red">presentes corporativos</span></>} sub="Demanda no Google, oferta por volume, IA SDR, outbound e projeção de 12 meses." items={['Demanda', 'Oferta', 'Inbound com IA SDR', 'Outbound e projeção']} /> },
  {
    id: 'b2b-demanda', chapter: 'b2b',
    render: () => (
      <Frame kicker="IV · Frente B2B · Demanda" title="17 mil buscas mensais por presente corporativo" src="Google Ads Keyword Planner · Brasil · média de 12 meses, com pico de outubro a dezembro" lede="Buscas mensais no Google Brasil; à direita de cada barra, a faixa de CPC para o topo.">
        <Legend items={[{ name: 'Termo genérico, exige negativas', color: '#6E655D' }, { name: 'Termo de presente qualificado', color: C.red }]} />
        <HBars
          labelWidth={380}
          rows={[
            { label: 'brindes corporativos', value: 9900, display: '9.900', color: '#6E655D', extra: 'R$2,68–9,69' },
            { label: 'presente corporativo', value: 1600, display: '1.600', color: C.red, extra: 'R$1,94–6,84' },
            { label: 'brindes personalizados para empresas', value: 1000, display: '1.000', color: '#6E655D', extra: 'R$3,86–11,96' },
            { label: 'presente para cliente e kit executivo', value: 780, display: '780', color: C.red, extra: 'R$1,46–5,28' },
            { label: 'kit corporativo', value: 720, display: '720', color: C.red, extra: 'R$2,32–9,88' },
            { label: 'presente para funcionários', value: 590, display: '590', color: C.red, extra: 'R$1,25–4,04' },
            { label: 'cesta de natal corporativa', value: 480, display: '480', color: C.red, extra: 'R$2,58–8,95' },
            { label: 'brindes corporativos sofisticados', value: 260, display: '260', color: C.red, extra: 'R$1,90–5,25' },
          ]}
        />
        <p className="note">Não há buscas por “presente corporativo bebida”: o comprador procura presente sofisticado, não gin. A página precisa vender o presente.</p>
      </Frame>
    ),
  },
  {
    id: 'b2b-oferta', chapter: 'b2b',
    render: () => (
      <Frame kicker="IV · Frente B2B · Oferta" title="Tabela corporativa por volume, com personalização" src="Custo informado pelo cliente · impostos estimados em 25% · preços propostos pela V4" lede="Preço por unidade com caixa presente e cartão com a marca do cliente.">
        <div className="tbl-wrap">
          <table className="tbl">
            <thead><tr><th>Volume</th><th>Inclui</th><th className="r">Preço</th><th className="r">Impostos</th><th className="r">Custo</th><th className="r">Margem</th></tr></thead>
            <tbody>
              <tr><td><b>12 a 49 unidades</b></td><td>Caixa presente e cartão</td><td className="r">R$149</td><td className="r">−R$37</td><td className="r">−R$48</td><td className="r"><b>R$64</b></td></tr>
              <tr><td><b>50 a 199 unidades</b></td><td>Mais tag com logo do cliente</td><td className="r">R$135</td><td className="r">−R$34</td><td className="r">−R$48</td><td className="r"><b>R$53</b></td></tr>
              <tr className="row-hl"><td><b>200 ou mais</b></td><td>Mais rótulo personalizado</td><td className="r">R$125</td><td className="r">−R$31</td><td className="r">−R$48</td><td className="r"><b>R$46</b></td></tr>
            </tbody>
          </table>
        </div>
        <div className="g3">
          <Stat n="R$48" label="Custo por unidade: R$36 de produto e R$12 de personalização" />
          <Stat n="60" label="Garrafas por contrato no cenário base" />
          <Stat n="R$125" label="Preço médio usado na projeção, de forma conservadora" accent />
        </div>
      </Frame>
    ),
  },
  {
    id: 'b2b-inbound', chapter: 'b2b', steps: 5,
    render: (c) => (
      <Frame kicker="IV · Frente B2B · Inbound" title="Do clique à proposta em minutos, com IA SDR" src="Google Ads Keyword Planner · estimativas V4" lede="Jornada inbound da frente corporativa. Avance para revelar cada etapa.">
        <div className="flow">
          {[
            { t: 'Mídia', d: 'Google B2B e Meta para RH e marketing' },
            { t: 'Página CNPJ', d: 'Tabela, personalização e formulário' },
            { t: 'IA SDR', d: 'Qualifica volume, data e orçamento' },
            { t: 'Proposta', d: 'Gerada com valores pré-acordados' },
            { t: 'Pedido', d: 'Negociação dentro da tabela' },
          ].map((x, i) => (
            <R i={i} step={c.step} key={x.t} className="flow-step">
              <span className="motor-i">0{i + 1}</span>
              <h3>{x.t}</h3>
              <p className="mute">{x.d}</p>
            </R>
          ))}
        </div>
        <p className="note">Inbound base: R$3 mil por mês de Google B2B, cerca de 670 cliques, 40 leads, 16 qualificados e 2 contratos. No 4º trimestre a verba sobe para até R$8 mil.</p>
      </Frame>
    ),
  },
  {
    id: 'b2b-outbound', chapter: 'b2b',
    render: () => (
      <Frame kicker="IV · Frente B2B · Outbound" title="A V4 opera a prospecção de ponta a ponta" lede="Divisão de responsabilidades e segmentos-alvo da operação outbound.">
        <div className="g4">
          {[
            { o: 'V4', t: 'Listas', d: 'Decisores de RH, marketing, CS e sócios nos segmentos-alvo.' },
            { o: 'V4', t: 'Ferramenta e cadência', d: 'IA SDR: 6 toques em 21 dias por e-mail e LinkedIn. WhatsApp só após resposta.' },
            { o: 'V4', t: 'Negociação', d: 'Dentro dos valores pré-acordados com a Líric.' },
            { o: 'Líric', t: 'Produto e entrega', d: 'Personalização, produção e logística dos pedidos.' },
          ].map((x) => (
            <div className={'panel owner ' + (x.o === 'V4' ? 'v4' : 'li')} key={x.t}>
              <span className="owner-tag">{x.o}</span>
              <h3>{x.t}</h3>
              <p className="mute">{x.d}</p>
            </div>
          ))}
        </div>
        <div className="chips">
          {['Advocacia e contabilidade', 'Imobiliárias', 'Concessionárias', 'Agências e consultorias', 'Assessorias de investimento', 'Indústria'].map((s) => <span className="chip" key={s}>{s}</span>)}
        </div>
      </Frame>
    ),
  },
  { id: 'projecao-b2b', chapter: 'b2b', render: (c) => <B2BProjSlide c={c} /> },

  /* V · Consolidado */
  { id: 'consolidado', chapter: 'final', render: (c) => <ConsolidadoSlide c={c} /> },
  {
    id: 'proximos', chapter: 'final', steps: 3,
    render: (c) => (
      <Frame kicker="V · Consolidado · Próximos passos" title="Três meses até o lançamento em fevereiro" src="Modelo V4, cenário base" lede="Resumo do cenário base e cronograma de preparação.">
        <div className="g4">
          <Stat n="19,5 mil" label="Garrafas no 1º ano" accent />
          <Stat n="R$2,6 mi" label="Receita no 1º ano" />
          <Stat n="65 / 35" label="Divisão B2C e B2B em garrafas" />
          <Stat n="9º mês" label="Meta de 2.000 atingida" />
        </div>
        <div className="g3 plan">
          {[
            { m: 'Dezembro', k: 'Preparação', d: 'Validar custos, impostos e capacidade. Aprovar preços e kits.' },
            { m: 'Janeiro', k: 'Construção', d: 'E-commerce, 30 primeiros criadores, listas e IA SDR.' },
            { m: 'Fevereiro', k: 'Lançamento', d: 'Google, Meta, afiliados, CRM e outbound no ar.' },
          ].map((x, i) => (
            <R i={i} step={c.step} key={x.m} className="block">
              <p className="mono-l">{x.k}</p><h3>{x.m}</h3><p className="mute">{x.d}</p>
            </R>
          ))}
        </div>
      </Frame>
    ),
  },
  { id: 'sep-proposta', chapter: 'proposta', kind: 'sep', render: () => <Sep num="VI" title={<>Proposta<br /><span className="red">V4 Company</span></>} sub="Escopo e investimento para colocar o plano em operação." items={['Escopo', 'Investimento', 'Condição de 12 meses']} /> },
  { id: 'proposta', chapter: 'proposta', steps: 1, render: (c) => <ProposalSlide c={c} /> },
  {
    id: 'obrigado', chapter: 'proposta', kind: 'cover',
    render: () => (
      <div className="cover end">
        <Staff />
        <p className="cover-k">V4 Company × Líric Destilaria</p>
        <h1>Obrigado<span className="red">.</span></h1>
        <p className="cover-sub">Próximo passo: aprovação da proposta e início da implementação em dezembro.</p>
      </div>
    ),
  },
];
