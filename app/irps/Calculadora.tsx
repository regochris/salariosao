"use client";

import Link from "next/link";
import { useState } from "react";
import { CampoDinheiro } from "@/components/CampoDinheiro";
import { Privado } from "@/components/irps/Pecas";
import { compararAnos, pct, LIMITE_SUBSIDIO_2027 } from "@/lib/impostos";
import { formatKz } from "@/lib/format";
import { label, pillPrimary, pillQuiet } from "@/lib/ui";

export type ValoresIniciais = { base?: number; alimentacao?: number; transporte?: number; outros?: number };

// O que a pessoa sabe sobre cada subsídio: não recebe, recebe e sabe o valor, ou recebe mas não sabe quanto.
type Subsidio = { recebe: boolean; valor: number };

export function Calculadora({ inicial = {} }: { inicial?: ValoresIniciais }) {
  const baseIni = inicial.base ?? 0;
  const brutoIni = baseIni + (inicial.alimentacao ?? 0) + (inicial.transporte ?? 0) + (inicial.outros ?? 0);
  const [base, setBase] = useState(baseIni);
  const [bruto, setBruto] = useState(brutoIni > baseIni ? brutoIni : 0);
  // Quem só recebe o salário base confirma-o aqui, em vez de repetir o valor no campo do bruto.
  const [soBase, setSoBase] = useState(false);
  const [alim, setAlim] = useState<Subsidio>({ recebe: Boolean(inicial.alimentacao), valor: inicial.alimentacao ?? 0 });
  const [transp, setTransp] = useState<Subsidio>({ recebe: Boolean(inicial.transporte), valor: inicial.transporte ?? 0 });
  const [deficiencia, setDeficiencia] = useState(false);
  const [detalhe, setDetalhe] = useState(false);

  // Diferença entre o bruto e o base = tudo o que não é salário base (subsídios, prémios, complementos).
  const temBruto = !soBase && bruto > 0;
  const erroBruto = temBruto && base > 0 && bruto < base;
  const diferenca = temBruto && !erroBruto ? bruto - base : 0;

  // Divide a diferença: primeiro os valores que a pessoa indicou; os que não sabe são estimados
  // até 43 000 Kz cada (o limite que não paga imposto), sem passar do que resta da diferença.
  let resto = diferenca;
  const parte = (s: Subsidio) => {
    if (!s.recebe || !s.valor) return 0;
    const v = Math.min(s.valor, resto);
    resto -= v;
    return v;
  };
  let alimentacao = parte(alim);
  let transporte = parte(transp);
  const porEstimar = [alim.recebe && !alim.valor, transp.recebe && !transp.valor].filter(Boolean).length;
  const cada = porEstimar ? Math.min(LIMITE_SUBSIDIO_2027, Math.floor(resto / porEstimar)) : 0;
  if (alim.recebe && !alim.valor) { alimentacao = cada; resto -= cada; }
  if (transp.recebe && !transp.valor) { transporte = cada; resto -= cada; }
  const outros = Math.max(0, resto);
  const estimado = porEstimar > 0 && diferenca > 0;
  const excedeu = (alim.recebe ? alim.valor : 0) + (transp.recebe ? transp.valor : 0) > diferenca && diferenca > 0;

  const c = compararAnos({ base, alimentacao, transporte, outros }, { deficiencia });
  const piorCaso = estimado ? compararAnos({ base, outros: diferenca }, { deficiencia }).a2027.liquido : null;
  const tem = base > 0 && !erroBruto && (temBruto || soBase);
  const m = c.a2027;

  // Para a partilha só seguem os valores que a pessoa escreveu, nunca as estimativas.
  const query = new URLSearchParams({ base: String(base), seguinte: "/irps/verificar-recibo" });
  if (alim.recebe && alim.valor) query.set("alimentacao", String(alimentacao));
  if (transp.recebe && transp.valor) query.set("transporte", String(transporte));

  const blocoSubsidio = (id: string, nome: string, s: Subsidio, set: (s: Subsidio) => void) => (
    <div className={`flex flex-col gap-2 rounded-[4px] border p-4 ${s.recebe ? "border-primary bg-primary-soft" : "border-line"}`}>
      <label className="flex min-h-6 cursor-pointer items-center gap-3 text-[15px] font-medium">
        <input type="checkbox" checked={s.recebe} onChange={(e) => set({ recebe: e.target.checked, valor: e.target.checked ? s.valor : 0 })} className="size-5 accent-[var(--primary)]" />
        Recebo subsídio de {nome}
      </label>
      {s.recebe && (
        <div className="flex flex-col gap-1.5 pl-8">
          <label htmlFor={id} className="text-[13px] text-muted">Valor por mês <span className="font-normal">(deixe vazio se não souber)</span></label>
          <CampoDinheiro id={id} valor={s.valor} onValor={(v) => set({ ...s, valor: v })} placeholder="Não sei" />
        </div>
      )}
    </div>
  );

  return (
    <section className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1.1fr] lg:gap-10">
      <form className="flex flex-col gap-5" onSubmit={(e) => e.preventDefault()} aria-label="Dados do salário">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="base" className={label}>Salário base mensal</label>
          <CampoDinheiro id="base" valor={base} onValor={setBase} grande placeholder="Ex.: 300 000" />
          <span className="text-xs leading-4 text-muted">O valor que consta no contrato, antes dos descontos do INSS e do IRPS.</span>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="bruto" className={label}>Salário bruto total</label>
          {!soBase && <CampoDinheiro id="bruto" valor={bruto} onValor={setBruto} placeholder="Base + subsídios, antes dos descontos" />}
          <span id="ajuda-bruto" aria-live="polite" className={`text-xs leading-4 ${erroBruto ? "text-error" : "text-muted"}`}>
            {erroBruto
              ? "O bruto não pode ser menor do que o salário base."
              : diferenca > 0
                ? `Diferença de ${formatKz(diferenca)} por mês em subsídios e outros valores.`
                : soBase ? "Bruto igual ao salário base." : "No recibo pode aparecer como «ilíquido» ou «total de abonos»."}
          </span>
          <label className="mt-1 flex min-h-11 cursor-pointer items-center gap-3 text-[15px]">
            <input type="checkbox" checked={soBase} onChange={(e) => setSoBase(e.target.checked)} className="size-5 accent-[var(--primary)]" />
            Só recebo o salário base, sem subsídios
          </label>
        </div>

        {diferenca > 0 && (
          <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
            <legend className="mb-1 text-sm font-medium">Como se divide a diferença de {formatKz(diferenca)}?</legend>
            <p className="m-0 mb-1 text-xs leading-4 text-muted">
              Só a alimentação e o transporte têm uma parte sem imposto (até {formatKz(LIMITE_SUBSIDIO_2027)} por mês cada). Marque-os se os recebe.
              O que sobrar é tratado como os restantes subsídios.
            </p>
            {blocoSubsidio("alimentacao", "alimentação", alim, setAlim)}
            {blocoSubsidio("transporte", "transporte", transp, setTransp)}
            <div className="flex items-start justify-between gap-3 rounded-[4px] border border-line bg-surface p-4">
              <span className="flex flex-col text-[15px] font-medium">
                Restantes subsídios
                <span className="text-[13px] font-normal text-muted">Renda de casa, isolamento, risco, turno, comunicações, complementos, prémios…</span>
              </span>
              <span className="flex shrink-0 flex-col items-end">
                <span className="num text-[17px] font-semibold">{formatKz(outros)}</span>
                <span className="text-[12px] font-medium text-warning">Pagam IRPS</span>
              </span>
            </div>
            {excedeu && <p role="alert" className="m-0 text-xs leading-4 text-error">Os valores indicados passam a diferença entre o bruto e o base. Usámos só até {formatKz(diferenca)}.</p>}
          </fieldset>
        )}

        <label className="flex min-h-11 cursor-pointer items-start gap-3 text-[15px] leading-[22px]">
          <input type="checkbox" checked={deficiencia} onChange={(e) => setDeficiencia(e.target.checked)} className="mt-1 size-5 accent-[var(--primary)]" />
          <span>Tenho incapacidade igual ou superior a 50% <span className="block text-[13px] text-muted">Isenção do art. 19.º, se o total de rendimentos no ano não passar de 25 milhões Kz.</span></span>
        </label>
        <Privado />
      </form>

      <div aria-live="polite" className="flex flex-col gap-4">
        <div className="flex flex-col gap-1 rounded-tile bg-surface p-6 md:p-7">
          <span className="text-sm text-muted">Salário líquido em 2027</span>
          <span className="num text-[44px] leading-[48px] font-semibold tracking-[-0.8px] md:text-[56px] md:leading-[60px]">{tem ? formatKz(m.liquido) : "— Kz"}</span>
          {tem && (
            c.diferencaMes > 0 ? (
              <span className="num text-[17px] font-semibold text-success">+ {formatKz(c.diferencaMes)} por mês do que com o IRT de 2026 · {formatKz(c.diferencaAno)} por ano</span>
            ) : c.diferencaMes < 0 ? (
              <span className="num text-[17px] font-semibold text-warning">{formatKz(c.diferencaMes)} por mês face ao IRT de 2026</span>
            ) : (
              <span className="text-[17px] text-muted">{m.imposto === 0 ? "Este salário não paga imposto, tal como em 2026." : "Sem diferença face a 2026."}</span>
            )
          )}
          {tem && estimado && piorCaso != null && piorCaso !== m.liquido && (
            <span className="num text-[13px] leading-[18px] text-muted">
              Estimativa: assumimos até {formatKz(LIMITE_SUBSIDIO_2027)} por subsídio que não sabe o valor. Se forem tributados por inteiro, o líquido fica em {formatKz(piorCaso)}.
            </span>
          )}
          {tem && (
            <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[13px] text-muted">
              <div className="rounded-[4px] bg-bg p-3"><span className="num block text-[17px] font-semibold text-ink">{formatKz(m.imposto)}</span>IRPS</div>
              <div className="rounded-[4px] bg-bg p-3"><span className="num block text-[17px] font-semibold text-ink">{m.isentoDeficiencia ? "Isento" : `${m.escalao}.º`}</span>Escalão</div>
              <div className="rounded-[4px] bg-bg p-3"><span className="num block text-[17px] font-semibold text-ink">{pct(m.taxaEfectiva)}</span>Taxa efectiva</div>
            </div>
          )}
        </div>

        {tem && (
          <div className="rounded-tile border border-line p-5">
            <button type="button" onClick={() => setDetalhe(!detalhe)} aria-expanded={detalhe} className="btn flex w-full items-center justify-between text-left font-semibold text-ink">
              Ver o cálculo, 2026 e 2027 <span aria-hidden>{detalhe ? "−" : "+"}</span>
            </button>
            {detalhe && (
              <div className="mt-3 overflow-x-auto">
                <table className="num w-full min-w-[420px] border-collapse text-[15px]">
                  <thead>
                    <tr className="text-left text-[13px] text-muted">
                      <th scope="col" className="border-b border-line py-2 font-medium"> </th>
                      <th scope="col" className="border-b border-line py-2 text-right font-medium">IRT 2026</th>
                      <th scope="col" className="border-b border-line py-2 text-right font-medium">IRPS 2027</th>
                    </tr>
                  </thead>
                  <tbody>
                    {([
                      ["Salário base", base, base],
                      ["Subsídios de alimentação e transporte", alimentacao + transporte, alimentacao + transporte],
                      ["Restantes subsídios (pagam imposto)", outros, outros],
                      ["Remuneração bruta", c.a2026.bruto, m.bruto],
                      ["INSS (3%)", -c.a2026.inss, -m.inss],
                      ["Subsídios que não pagam imposto", -c.a2026.naoSujeito, -m.naoSujeito],
                      ["Rendimento colectável", c.a2026.colectavel, m.colectavel],
                      ["Imposto", -c.a2026.imposto, -m.imposto],
                      ["Salário líquido", c.a2026.liquido, m.liquido],
                    ] as [string, number, number][]).map(([n, a, b], i) => (
                      <tr key={n} className={n === "Salário líquido" || n === "Remuneração bruta" ? "font-semibold" : ""}>
                        <th scope="row" className="border-b border-line py-2 text-left font-normal">{n}</th>
                        <td className="border-b border-line py-2 text-right">{a < 0 ? `− ${formatKz(-a)}` : formatKz(a)}</td>
                        <td className="border-b border-line py-2 text-right">{b < 0 ? `− ${formatKz(-b)}` : formatKz(b)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="m-0 mt-3 text-[13px] leading-[18px] text-muted">
                  Em 2026, alimentação e transporte não pagavam IRT até 30 000 Kz cada; em 2027 o limite sobe para 43 000 Kz. A taxa
                  marginal em 2027 é de {pct(m.taxaMarginal, 0)}.
                </p>
              </div>
            )}
          </div>
        )}

        {tem && (
          <div className="flex flex-col gap-2 rounded-tile border border-line p-5">
            <strong className="font-semibold">E agora?</strong>
            <span className="text-[15px] leading-[22px] text-muted">Confirme se o seu recibo de Janeiro retém este valor. É gratuito para quem partilha o salário de forma anónima.</span>
            <div className="mt-1 flex flex-wrap gap-2">
              <Link href="/irps/verificar-recibo" className={pillPrimary}>Verificar o meu recibo</Link>
              <Link href={`/partilhar?${query}`} className={pillQuiet}>Partilhar este salário</Link>
            </div>
          </div>
        )}
        {!tem && <p className="m-0 text-[15px] text-muted">{base > 0 && !erroBruto ? "Escreva agora o salário bruto total, ou marque que só recebe o salário base." : "Escreva o salário base e o salário bruto total para ver o resultado."}</p>}
      </div>
    </section>
  );
}
