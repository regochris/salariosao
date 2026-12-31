// Motor de cálculo do IRPS (Lei n.º 12/26, de 29 de Dezembro, em vigor desde 1 de Janeiro de 2027)
// e do IRT de 2026 (Lei n.º 14/25, OGE 2026), usado só para comparação.
// Todos os cálculos correm no browser ou no servidor sem guardar nada.

export type Escalao = { ate: number | null; taxa: number; parcelaFixa: number; excessoDe: number };

// Anexo II — Tabela de Retenção do IRPS (rendimentos mensais do trabalho dependente, categoria A).
export const TABELA_IRPS_MENSAL: Escalao[] = [
  { ate: 150_000, taxa: 0, parcelaFixa: 0, excessoDe: 0 },
  { ate: 500_000, taxa: 0.16, parcelaFixa: 0, excessoDe: 150_000 },
  { ate: 1_500_000, taxa: 0.19, parcelaFixa: 56_000, excessoDe: 500_000 },
  { ate: 2_500_000, taxa: 0.22, parcelaFixa: 246_000, excessoDe: 1_500_000 },
  { ate: 20_000_000, taxa: 0.25, parcelaFixa: 466_000, excessoDe: 2_500_000 },
  { ate: null, taxa: 0.3, parcelaFixa: 4_841_000, excessoDe: 20_000_000 },
];

// Anexo I — Tabela Geral do IRPS (rendimento colectável anual, todas as categorias).
export const TABELA_IRPS_ANUAL: Escalao[] = [
  { ate: 1_800_000, taxa: 0, parcelaFixa: 0, excessoDe: 0 },
  { ate: 6_000_000, taxa: 0.16, parcelaFixa: 0, excessoDe: 1_800_000 },
  { ate: 18_000_000, taxa: 0.19, parcelaFixa: 672_000, excessoDe: 6_000_000 },
  { ate: 30_000_000, taxa: 0.22, parcelaFixa: 2_952_000, excessoDe: 18_000_000 },
  { ate: 240_000_000, taxa: 0.25, parcelaFixa: 5_592_000, excessoDe: 30_000_000 },
  { ate: null, taxa: 0.3, parcelaFixa: 58_092_000, excessoDe: 240_000_000 },
];

// Tabela do IRT (Grupo A) em vigor em 2026: Lei n.º 14/25 (isenção até 150 000 Kz).
export const TABELA_IRT_2026: Escalao[] = [
  { ate: 150_000, taxa: 0, parcelaFixa: 0, excessoDe: 0 },
  { ate: 200_000, taxa: 0.16, parcelaFixa: 12_500, excessoDe: 150_000 },
  { ate: 300_000, taxa: 0.18, parcelaFixa: 31_250, excessoDe: 200_000 },
  { ate: 500_000, taxa: 0.19, parcelaFixa: 49_250, excessoDe: 300_000 },
  { ate: 1_000_000, taxa: 0.2, parcelaFixa: 87_250, excessoDe: 500_000 },
  { ate: 1_500_000, taxa: 0.21, parcelaFixa: 187_250, excessoDe: 1_000_000 },
  { ate: 2_000_000, taxa: 0.22, parcelaFixa: 292_250, excessoDe: 1_500_000 },
  { ate: 2_500_000, taxa: 0.23, parcelaFixa: 402_250, excessoDe: 2_000_000 },
  { ate: 5_000_000, taxa: 0.24, parcelaFixa: 517_250, excessoDe: 2_500_000 },
  { ate: 10_000_000, taxa: 0.245, parcelaFixa: 1_117_250, excessoDe: 5_000_000 },
  { ate: null, taxa: 0.25, parcelaFixa: 2_342_250, excessoDe: 10_000_000 },
];

export const TAXA_INSS_TRABALHADOR = 0.03;
// Art. 18.º, n.º 1, al. e) e f): alimentação e transporte não sujeitos até 43 000 Kz/mês cada.
export const LIMITE_SUBSIDIO_2027 = 43_000;
// Até 2026 (Código do IRT): 30 000 Kz/mês cada.
export const LIMITE_SUBSIDIO_2026 = 30_000;
// Art. 39.º: subsídios de férias e de Natal à taxa autónoma de 10%, até 100% do salário-base.
export const TAXA_SUBSIDIO_NATAL_FERIAS = 0.1;
// Art. 38.º, n.º 6: prestação de serviços (categoria B) com retenção de 6,5%.
export const TAXA_SERVICOS = 0.065;
// Art. 27.º: sem contabilidade até 25 milhões Kz de facturação anual.
export const LIMITE_SEM_CONTABILIDADE = 25_000_000;
// Art. 38.º, n.º 10: retenção de 10% nos rendimentos prediais (rendas).
export const TAXA_RENDAS = 0.1;
// Art. 33.º: dedução de despesas de manutenção até 40% da renda.
export const LIMITE_DEDUCAO_RENDAS = 0.4;

const r0 = (v: number) => Math.round(v);
const pos = (v: number) => Math.max(0, Number.isFinite(v) ? v : 0);

export function escalaoDe(tabela: Escalao[], valor: number): number {
  const i = tabela.findIndex((e) => e.ate == null || valor <= e.ate);
  return i === -1 ? tabela.length : i + 1;
}

export function aplicarTabela(tabela: Escalao[], valor: number): number {
  const v = pos(valor);
  const e = tabela[escalaoDe(tabela, v) - 1];
  if (e.taxa === 0) return 0;
  return Math.max(0, e.parcelaFixa + (v - e.excessoDe) * e.taxa);
}

// ---------- Categoria A: salário mensal ----------

export type Remuneracao = {
  base: number;
  alimentacao?: number;
  transporte?: number;
  /** Outros subsídios e prémios mensais em dinheiro (renda, risco, turno…): sujeitos a imposto. */
  outros?: number;
};

export type ResultadoMes = {
  ano: 2026 | 2027;
  bruto: number;
  inss: number;
  naoSujeito: number;
  colectavel: number;
  imposto: number;
  liquido: number;
  escalao: number;
  taxaMarginal: number;
  taxaEfectiva: number;
  isentoDeficiencia: boolean;
};

export function calcularMes(r: Remuneracao, ano: 2026 | 2027 = 2027, opcoes: { deficiencia?: boolean } = {}): ResultadoMes {
  const base = pos(r.base), alim = pos(r.alimentacao ?? 0), transp = pos(r.transporte ?? 0), outros = pos(r.outros ?? 0);
  const limite = ano === 2027 ? LIMITE_SUBSIDIO_2027 : LIMITE_SUBSIDIO_2026;
  const tabela = ano === 2027 ? TABELA_IRPS_MENSAL : TABELA_IRT_2026;
  const bruto = base + alim + transp + outros;
  const inss = bruto * TAXA_INSS_TRABALHADOR;
  const naoSujeito = Math.min(alim, limite) + Math.min(transp, limite);
  const colectavel = pos(bruto - inss - naoSujeito);
  // Art. 19.º, n.º 1, al. b): incapacidade igual ou superior a 50% (com rendimento anual até 25 milhões Kz).
  const isentoDeficiencia = ano === 2027 && Boolean(opcoes.deficiencia);
  const imposto = isentoDeficiencia ? 0 : aplicarTabela(tabela, colectavel);
  const e = tabela[escalaoDe(tabela, colectavel) - 1];
  return {
    ano,
    bruto: r0(bruto),
    inss: r0(inss),
    naoSujeito: r0(naoSujeito),
    colectavel: r0(colectavel),
    imposto: r0(imposto),
    liquido: r0(bruto - inss - imposto),
    escalao: escalaoDe(tabela, colectavel),
    taxaMarginal: isentoDeficiencia ? 0 : e.taxa,
    taxaEfectiva: bruto > 0 ? imposto / bruto : 0,
    isentoDeficiencia,
  };
}

export function compararAnos(r: Remuneracao, opcoes: { deficiencia?: boolean } = {}) {
  const a2026 = calcularMes(r, 2026);
  const a2027 = calcularMes(r, 2027, opcoes);
  return { a2026, a2027, diferencaMes: a2027.liquido - a2026.liquido, diferencaAno: (a2027.liquido - a2026.liquido) * 12 };
}

// Compatibilidade com a calculadora antiga.
export function calcularLiquido(base: number, subsidios: number) {
  const m = calcularMes({ base, outros: subsidios }, 2027);
  return { bruto: m.bruto, ss: m.inss, irt: m.imposto, liquido: m.liquido };
}

// ---------- Subsídios de Natal e de férias (art. 39.º) ----------

export type ResultadoSubsidio = {
  subsidio: number;
  inss: number;
  parteTaxaAutonoma: number;
  excesso: number;
  impostoTaxaAutonoma: number;
  impostoExcesso: number;
  imposto: number;
  liquido: number;
  /** Para comparação: imposto se o subsídio fosse somado ao salário do mês e tributado pela tabela mensal. */
  impostoPelaTabela: number;
};

/**
 * Subsídio de Natal ou de férias pago num mês.
 * - INSS de 3% sobre o subsídio.
 * - Taxa autónoma de 10% sobre a parte até 100% do salário-base (líquida de INSS).
 * - A parte acima de 100% do salário-base segue a tabela mensal, somada ao salário do mês (interpretação do art. 39.º, n.º 2).
 */
export function calcularSubsidio(subsidio: number, salarioBase: number, mes: Remuneracao): ResultadoSubsidio {
  const s = pos(subsidio), base = pos(salarioBase);
  const inss = s * TAXA_INSS_TRABALHADOR;
  const parte = Math.min(s, base);
  const excesso = pos(s - base);
  const liquidoInss = (v: number) => v * (1 - TAXA_INSS_TRABALHADOR);
  const impostoTaxaAutonoma = liquidoInss(parte) * TAXA_SUBSIDIO_NATAL_FERIAS;
  const colectavelMes = calcularMes(mes, 2027).colectavel;
  const impostoExcesso = excesso > 0
    ? aplicarTabela(TABELA_IRPS_MENSAL, colectavelMes + liquidoInss(excesso)) - aplicarTabela(TABELA_IRPS_MENSAL, colectavelMes)
    : 0;
  const impostoPelaTabela = aplicarTabela(TABELA_IRPS_MENSAL, colectavelMes + liquidoInss(s)) - aplicarTabela(TABELA_IRPS_MENSAL, colectavelMes);
  const imposto = impostoTaxaAutonoma + impostoExcesso;
  return {
    subsidio: r0(s),
    inss: r0(inss),
    parteTaxaAutonoma: r0(parte),
    excesso: r0(excesso),
    impostoTaxaAutonoma: r0(impostoTaxaAutonoma),
    impostoExcesso: r0(impostoExcesso),
    imposto: r0(imposto),
    liquido: r0(s - inss - imposto),
    impostoPelaTabela: r0(impostoPelaTabela),
  };
}

// ---------- Categoria B: trabalho por conta própria (sem contabilidade) ----------

export type EntradaIndependente = {
  /** Serviços pagos por empresas ou entidades com contabilidade (retêm 6,5%). Valor anual. */
  servicosEmpresas: number;
  /** Serviços pagos por particulares, plataformas digitais ou clientes no estrangeiro (sem retenção). Valor anual. */
  servicosOutros: number;
  /** Vendas de bens (comércio, produtos). Valor anual. */
  vendas: number;
};

export type ResultadoIndependente = {
  facturacao: number;
  retencao: number;
  colectavelTabela: number;
  impostoTabela: number;
  escalao: number;
  imposto: number;
  liquido: number;
  taxaEfectiva: number;
  acimaLimite: boolean;
};

/**
 * Regime sem contabilidade (art. 27.º e 38.º):
 * - Serviços a entidades com contabilidade: 6,5% retidos na fonte, a título definitivo (liberatório).
 * - Restantes serviços: 100% do valor entra no rendimento colectável; vendas de bens: 30% da facturação.
 * - Esse rendimento colectável paga pela Tabela Geral anual (Anexo I), na declaração de Março.
 * Em 2027 cada categoria é tributada em separado (art. 3.º, n.º 6, da Lei 12/26).
 */
export function calcularIndependente(e: EntradaIndependente): ResultadoIndependente {
  const se = pos(e.servicosEmpresas), so = pos(e.servicosOutros), v = pos(e.vendas);
  const facturacao = se + so + v;
  const retencao = se * TAXA_SERVICOS;
  const colectavelTabela = so + v * 0.3;
  const impostoTabela = aplicarTabela(TABELA_IRPS_ANUAL, colectavelTabela);
  const imposto = retencao + impostoTabela;
  return {
    facturacao: r0(facturacao),
    retencao: r0(retencao),
    colectavelTabela: r0(colectavelTabela),
    impostoTabela: r0(impostoTabela),
    escalao: escalaoDe(TABELA_IRPS_ANUAL, colectavelTabela),
    imposto: r0(imposto),
    liquido: r0(facturacao - imposto),
    taxaEfectiva: facturacao > 0 ? imposto / facturacao : 0,
    acimaLimite: facturacao > LIMITE_SEM_CONTABILIDADE,
  };
}

// ---------- Categoria D: rendas ----------

export type EntradaRendas = {
  rendaMensal: number;
  meses: number;
  /** Despesas anuais de manutenção e conservação suportadas pelo senhorio. */
  despesas: number;
  /** O inquilino é uma empresa ou entidade com contabilidade (faz a retenção de 10%). */
  inquilinoEmpresa: boolean;
};

export type ResultadoRendas = {
  rendaAnual: number;
  deducao: number;
  deducaoMaxima: number;
  colectavel: number;
  retencao: number;
  impostoAnual: number;
  aPagarNaDeclaracao: number;
  liquido: number;
  escalao: number;
};

/**
 * Art. 33.º: colectável = rendas − despesas de manutenção (até 40%).
 * Art. 38.º, n.º 10: retenção de 10% quando o inquilino tem contabilidade.
 * Imposto anual estimado pela Tabela Geral (art. 38.º, n.º 13), abatendo a retenção (interpretação: a lei não diz que a retenção é definitiva).
 */
export function calcularRendas(e: EntradaRendas): ResultadoRendas {
  const rendaAnual = pos(e.rendaMensal) * Math.min(12, Math.max(0, Math.round(e.meses)));
  const deducaoMaxima = rendaAnual * LIMITE_DEDUCAO_RENDAS;
  const deducao = Math.min(pos(e.despesas), deducaoMaxima);
  const colectavel = rendaAnual - deducao;
  const retencao = e.inquilinoEmpresa ? colectavel * TAXA_RENDAS : 0;
  const impostoAnual = aplicarTabela(TABELA_IRPS_ANUAL, colectavel);
  return {
    rendaAnual: r0(rendaAnual),
    deducao: r0(deducao),
    deducaoMaxima: r0(deducaoMaxima),
    colectavel: r0(colectavel),
    retencao: r0(retencao),
    impostoAnual: r0(impostoAnual),
    aPagarNaDeclaracao: r0(impostoAnual - retencao),
    liquido: r0(rendaAnual - impostoAnual),
    escalao: escalaoDe(TABELA_IRPS_ANUAL, colectavel),
  };
}

// ---------- Verificação do recibo ----------

export type Recibo = Remuneracao & {
  /** Subsídio de Natal ou de férias pago neste mês (opcional). */
  subsidio?: number;
  inssRetido: number;
  impostoRetido: number;
};

export type Problema = { codigo: string; titulo: string; texto: string; artigo: string };

export type ResultadoVerificacao = {
  esperado: { inss: number; imposto: number; impostoSalario: number; impostoSubsidio: number; liquido: number };
  retido: { inss: number; imposto: number };
  diferencaImposto: number;
  diferencaInss: number;
  estado: "certo" | "a_mais" | "a_menos";
  problemas: Problema[];
};

const perto = (a: number, b: number) => Math.abs(a - b) <= Math.max(150, Math.abs(b) * 0.01);

/** IRT de 2026 sobre um subsídio de Natal ou férias: somado ao salário do mês e tributado pela tabela. */
function subsidioIrt2026(subsidio: number, mes: Remuneracao) {
  const m = calcularMes(mes, 2026);
  const inss = subsidio * TAXA_INSS_TRABALHADOR;
  const imposto = aplicarTabela(TABELA_IRT_2026, m.colectavel + subsidio - inss) - m.imposto;
  return { subsidio, inss, imposto };
}

/** Compara o recibo com a lei em vigor no mês a que respeita: IRT até Dezembro de 2026, IRPS desde Janeiro de 2027. */
export function verificarRecibo(r: Recibo, ano: 2026 | 2027 = 2027): ResultadoVerificacao {
  const mes = calcularMes(r, ano);
  const sub = r.subsidio && r.subsidio > 0
    ? (ano === 2027 ? calcularSubsidio(r.subsidio, r.base, r) : subsidioIrt2026(r.subsidio, r))
    : null;
  const esperadoImposto = mes.imposto + (sub?.imposto ?? 0);
  const esperadoInss = mes.inss + (sub?.inss ?? 0);
  const retidoImposto = r0(pos(r.impostoRetido));
  const retidoInss = r0(pos(r.inssRetido));
  const diferencaImposto = retidoImposto - esperadoImposto;
  const diferencaInss = retidoInss - esperadoInss;
  const estado = perto(retidoImposto, esperadoImposto) ? "certo" : diferencaImposto > 0 ? "a_mais" : "a_menos";

  const problemas: Problema[] = [];
  if (estado !== "certo" && ano === 2026) {
    const semNaoSujeicao = aplicarTabela(TABELA_IRT_2026, mes.bruto - mes.inss) + (sub?.imposto ?? 0);
    if (mes.naoSujeito > 0 && perto(retidoImposto, semNaoSujeicao)) {
      problemas.push({
        codigo: "subsidios_tributados",
        titulo: "Os subsídios de alimentação e transporte foram tributados por inteiro",
        texto: `Em 2026, até 30 000 Kz por mês de cada um destes subsídios não pagava IRT. Neste recibo, ${mes.naoSujeito.toLocaleString("pt-AO")} Kz deviam ter ficado de fora.`,
        artigo: "Código do IRT (Lei n.º 14/25)",
      });
    }
  }
  if (estado !== "certo" && ano === 2027) {
    // Hipóteses de erro mais comuns, testadas contra o valor retido.
    const m26 = calcularMes(r, 2026);
    const irt = sub ? aplicarTabela(TABELA_IRT_2026, m26.colectavel + sub.subsidio * (1 - TAXA_INSS_TRABALHADOR)) : m26.imposto;
    if (perto(retidoImposto, irt)) {
      problemas.push({
        codigo: "tabela_irt",
        titulo: "Parece que ainda usaram a tabela do IRT de 2026",
        texto: "O valor retido coincide com a tabela antiga. Desde 1 de Janeiro de 2027 aplica-se a tabela de retenção do IRPS.",
        artigo: "Lei n.º 12/26, art. 38.º, n.º 4, e Anexo II",
      });
    }
    const semNaoSujeicao = aplicarTabela(TABELA_IRPS_MENSAL, mes.bruto - mes.inss) + (sub?.imposto ?? 0);
    if (mes.naoSujeito > 0 && perto(retidoImposto, semNaoSujeicao)) {
      problemas.push({
        codigo: "subsidios_tributados",
        titulo: "Os subsídios de alimentação e transporte foram tributados por inteiro",
        texto: `Até 43 000 Kz por mês de cada um destes subsídios não paga imposto. Neste recibo, ${mes.naoSujeito.toLocaleString("pt-AO")} Kz deviam ter ficado de fora.`,
        artigo: "Lei n.º 12/26, art. 18.º, n.º 1, al. e) e f)",
      });
    }
    const pelaTabela = r.subsidio && r.subsidio > 0 ? calcularSubsidio(r.subsidio, r.base, r).impostoPelaTabela : null;
    if (pelaTabela != null && perto(retidoImposto, mes.imposto + pelaTabela)) {
      problemas.push({
        codigo: "subsidio_pela_tabela",
        titulo: "O subsídio de Natal ou de férias foi tributado pela tabela",
        texto: "Até ao valor do salário-base, estes subsídios pagam uma taxa fixa de 10%, separada do salário do mês.",
        artigo: "Lei n.º 12/26, art. 39.º",
      });
    }
    const semInss = aplicarTabela(TABELA_IRPS_MENSAL, mes.bruto - mes.naoSujeito) + (sub?.imposto ?? 0);
    if (perto(retidoImposto, semInss)) {
      problemas.push({
        codigo: "sem_inss",
        titulo: "O INSS não foi abatido antes de calcular o imposto",
        texto: "O imposto calcula-se sobre o salário depois de descontar a contribuição para a segurança social.",
        artigo: "Lei n.º 12/26, art. 24.º, al. a)",
      });
    }
  }
  if (!perto(retidoInss, esperadoInss)) {
    problemas.push({
      codigo: "inss",
      titulo: "O desconto do INSS não corresponde a 3%",
      texto: "A contribuição do trabalhador para a segurança social é de 3% da remuneração. Confirme com os recursos humanos que componentes entram no cálculo.",
      artigo: "Regime da protecção social obrigatória",
    });
  }

  return {
    esperado: { inss: r0(esperadoInss), imposto: r0(esperadoImposto), impostoSalario: mes.imposto, impostoSubsidio: r0(sub?.imposto ?? 0), liquido: r0(mes.bruto + (sub?.subsidio ?? 0) - esperadoInss - esperadoImposto) },
    retido: { inss: retidoInss, imposto: retidoImposto },
    diferencaImposto: r0(diferencaImposto),
    diferencaInss: r0(diferencaInss),
    estado,
    problemas,
  };
}

// ---------- Páginas por valor de salário ----------

export const SALARIOS_PAGINAS = [
  70_000, 80_000, 90_000, 100_000, 110_000, 120_000, 130_000, 140_000, 150_000, 160_000, 175_000, 200_000, 225_000, 250_000,
  275_000, 300_000, 350_000, 400_000, 450_000, 500_000, 550_000, 600_000, 700_000, 800_000, 900_000, 1_000_000, 1_200_000,
  1_500_000, 1_800_000, 2_000_000, 2_500_000, 3_000_000, 4_000_000, 5_000_000,
];

export const pct = (v: number, casas = 1) => `${(v * 100).toLocaleString("pt-AO", { maximumFractionDigits: casas })}%`;

// ---------- Vários empregadores (categoria A) ----------

export type ResultadoVariosEmpregos = {
  empregos: ResultadoMes[];
  retidoMes: number;
  retidoAno: number;
  colectavelAno: number;
  impostoAno: number;
  escalaoAno: number;
  acerto: number;
};

/**
 * Cada empregador retém pela tabela mensal como se fosse o único salário. Na declaração anual
 * (obrigatória com mais de uma entidade patronal, art. 52.º, n.º 3) o rendimento de todos os empregos
 * é somado e liquidado pela Tabela Geral (Anexo I); a diferença face ao retido paga-se ou é devolvida.
 * Estimativa para 12 meses iguais, sem subsídios de Natal e férias. O limite de 43 000 Kz da alimentação
 * e do transporte aplica-se à pessoa, por isso é contado uma só vez no total.
 * Interpretação dos art. 29.º, 38.º e 52.º, a confirmar quando a AGT publicar o modelo da declaração.
 */
export function calcularVariosEmpregos(empregos: Remuneracao[]): ResultadoVariosEmpregos {
  const meses = empregos.map((e) => calcularMes(e, 2027));
  const retidoMes = meses.reduce((t, m) => t + m.imposto, 0);
  const somar = (k: keyof Remuneracao) => empregos.reduce((t, e) => t + pos(e[k] ?? 0), 0);
  const bruto = meses.reduce((t, m) => t + m.bruto, 0);
  const inss = meses.reduce((t, m) => t + m.inss, 0);
  const naoSujeito = Math.min(somar("alimentacao"), LIMITE_SUBSIDIO_2027) + Math.min(somar("transporte"), LIMITE_SUBSIDIO_2027);
  const colectavelAno = pos(bruto - inss - naoSujeito) * 12;
  const impostoAno = aplicarTabela(TABELA_IRPS_ANUAL, colectavelAno);
  return {
    empregos: meses,
    retidoMes: r0(retidoMes),
    retidoAno: r0(retidoMes * 12),
    colectavelAno: r0(colectavelAno),
    impostoAno: r0(impostoAno),
    escalaoAno: escalaoDe(TABELA_IRPS_ANUAL, colectavelAno),
    acerto: r0(impostoAno - retidoMes * 12),
  };
}
