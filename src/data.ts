// Modelo do cenário base. Mês 1 = fevereiro de 2027 (lançamento do e-commerce).
export const MONTHS = ['Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez', 'Jan'];

const META_BUDGET = [8000, 10000, 12000, 14000, 16000, 18000, 22000, 20000, 22000, 26000, 30000, 18000];
const META_CPA = [115, 105, 95, 88, 82, 78, 74, 76, 75, 72, 70, 78];
const G_BUDGET = [3000, 3500, 4000, 4500, 4500, 4500, 7000, 4500, 5000, 6500, 8000, 4000];
const G_CPA = [60, 55, 52, 50, 50, 50, 48, 50, 50, 48, 46, 52];
const AFILIADOS = [15, 30, 50, 70, 90, 110, 150, 130, 150, 180, 220, 140];
const ORGANICO = [60, 65, 70, 75, 80, 85, 95, 90, 95, 110, 130, 90];

const B2B_OUT = [1, 2, 3, 4, 5, 6, 6, 8, 12, 16, 14, 4];
const B2B_IN = [0, 1, 1, 2, 2, 2, 2, 3, 5, 7, 6, 1];
const B2B_GOOGLE = [2000, 2500, 3000, 3000, 3000, 3000, 3000, 4000, 6000, 8000, 6000, 2000];

export const GARRAFAS_POR_PEDIDO = 1.6;
export const CUSTO_GARRAFA = 36;

export type B2CParams = { ticket: number; conv: number; recompra: number; midia: number };
export type B2BParams = { contatos: number; resposta: number; qualif: number; fechamento: number; garrafas: number; preco: number };

export const B2C_BASE: B2CParams = { ticket: 220, conv: 2.5, recompra: 22, midia: 1 };
export const B2B_BASE: B2BParams = { contatos: 1500, resposta: 4, qualif: 40, fechamento: 25, garrafas: 60, preco: 125 };

export function margemPedido(ticket: number) {
  // impostos estimados 25% + gateway 5%, produto 1,6 garrafa, embalagem R$12, frete R$20
  return ticket * 0.7 - GARRAFAS_POR_PEDIDO * CUSTO_GARRAFA - 12 - 20;
}

export function projectB2C(p: B2CParams) {
  const convF = 2.5 / p.conv;
  const scaleF = Math.pow(p.midia, 0.2); // retorno decrescente ao aumentar a verba
  const rows: {
    mes: string; meta: number; google: number; afiliados: number; organico: number;
    novos: number; recompra: number; pedidos: number; garrafas: number; receita: number; midia: number; margem: number;
  }[] = [];
  const novos: number[] = [];
  const mc = margemPedido(p.ticket);
  const rf = p.recompra / 22;
  for (let i = 0; i < 12; i++) {
    const metaB = META_BUDGET[i] * p.midia;
    const gB = G_BUDGET[i] * p.midia;
    const meta = metaB / (META_CPA[i] * convF * scaleF);
    const google = gB / (G_CPA[i] * convF * scaleF);
    const n = meta + google + AFILIADOS[i] + ORGANICO[i];
    novos.push(n);
    const rec = rf * (0.22 * (novos[i - 2] ?? 0) + 0.12 * (novos[i - 4] ?? 0) + 0.08 * (novos[i - 6] ?? 0));
    const ped = n + rec;
    const midia = metaB + gB;
    const custoAfiliados = AFILIADOS[i] * 0.15 * p.ticket * 0.9 + 1600;
    rows.push({
      mes: MONTHS[i], meta, google, afiliados: AFILIADOS[i], organico: ORGANICO[i],
      novos: n, recompra: rec, pedidos: ped, garrafas: ped * GARRAFAS_POR_PEDIDO,
      receita: ped * p.ticket, midia, margem: ped * mc - midia - custoAfiliados - 600,
    });
  }
  const sum = (k: keyof (typeof rows)[number]) => rows.reduce((a, r) => a + (r[k] as number), 0);
  return {
    rows,
    total: {
      garrafas: sum('garrafas'), receita: sum('receita'), midia: sum('midia'), pedidos: sum('pedidos'),
      novos: sum('novos'), recompra: sum('recompra'), margem: sum('margem'),
    },
  };
}

export function projectB2B(p: B2BParams) {
  const f = (p.contatos / 1500) * (p.resposta / 4) * (p.qualif / 40) * (p.fechamento / 25);
  const rows = MONTHS.map((mes, i) => {
    const outb = B2B_OUT[i] * f;
    const inb = B2B_IN[i];
    const garrafasOut = outb * p.garrafas;
    const garrafasIn = inb * p.garrafas;
    const garrafas = garrafasOut + garrafasIn;
    return {
      mes, outb, inb, garrafasOut, garrafasIn, garrafas,
      receita: garrafas * p.preco,
      margem: garrafas * (p.preco * 0.75 - 48) - B2B_GOOGLE[i],
    };
  });
  const sum = (k: keyof (typeof rows)[number]) => rows.reduce((a, r) => a + (r[k] as number), 0);
  const steady = {
    contatos: p.contatos,
    respostas: p.contatos * (p.resposta / 100),
    qualificados: p.contatos * (p.resposta / 100) * (p.qualif / 100),
    contratos: p.contatos * (p.resposta / 100) * (p.qualif / 100) * (p.fechamento / 100),
  };
  return {
    rows, steady,
    total: { contratos: sum('outb') + sum('inb'), outb: sum('outb'), inb: sum('inb'), garrafas: sum('garrafas'), receita: sum('receita'), margem: sum('margem'), google: B2B_GOOGLE.reduce((a, b) => a + b, 0) },
  };
}

// formatação pt-BR
export const n0 = (v: number) => Math.round(v).toLocaleString('pt-BR');
export const n1 = (v: number) => v.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
export const brl = (v: number) => 'R$' + Math.round(v).toLocaleString('pt-BR');
export const brlMil = (v: number) => 'R$' + n1(v / 1000) + ' mil';
export const brlMi = (v: number) => 'R$' + (v / 1e6).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' mi';
export const pct = (v: number, d = 0) => v.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d }) + '%';
