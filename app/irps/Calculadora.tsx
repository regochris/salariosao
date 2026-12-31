"use client";

import Link from "next/link";
import { useState } from "react";
import { CampoDinheiro } from "@/components/CampoDinheiro";
import { Privado } from "@/components/irps/Pecas";
import { compararAnos, pct, LIMITE_SUBSIDIO_2027 } from "@/lib/impostos";
import { formatKz } from "@/lib/format";
import { label, pillPrimary, pillQuiet } from "@/lib/ui";

export type ValoresIniciais = { base?: number; alimentacao?: number; transporte?: number; outros?: number };

export function Calculadora({ inicial = {} }: { inicial?: ValoresIniciais }) {
  const [base, setBase] = useState(inicial.base ?? 0);
  const [alimentacao, setAlimentacao] = useState(inicial.alimentacao ?? 0);
  const [transporte, setTransporte] = useState(inicial.transporte ?? 0);
  const [outros, setOutros] = useState(inicial.outros ?? 0);
  const [deficiencia, setDeficiencia] = useState(false);
  const [detalhe, setDetalhe] = useState(false);

  const c = compararAnos({ base, alimentacao, transporte, outros }, { deficiencia });
  const tem = base > 0;
  const m = c.a2027;

  const query = new URLSearchParams({ base: String(base), alimentacao: String(alimentacao), transporte: String(transporte), seguinte: "/irps/verificar-recibo" });

  return (
    <section className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1.1fr] lg:gap-10">
      <form className="flex flex-col gap-4" onSubmit={(e) => e.preventDefault()} aria-label="Dados do salário">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="base" className={label}>Salário base mensal</label>
          <CampoDinheiro id="base" valor={base} onValor={setBase} grande placeholder="Ex.: 300 000" />
          <span className="text-xs leading-4 text-muted">O valor que consta no contrato, antes dos descontos do INSS e do IRPS.</span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="alimentacao" className={label}>Subsídio de alimentação</label>
            <CampoDinheiro id="alimentacao" valor={alimentacao} onValor={setAlimentacao} placeholder="0" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="transporte" className={label}>Subsídio de transporte</label>
            <CampoDinheiro id="transporte" valor={transporte} onValor={setTransporte} placeholder="0" />
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="outros" className={label}>Outros subsídios e prémios mensais <span className="font-normal text-muted">(opcional)</span></label>
          <CampoDinheiro id="outros" valor={outros} onValor={setOutros} placeholder="Renda, risco, turno…" />
          <span className="text-xs leading-4 text-muted">Até {formatKz(LIMITE_SUBSIDIO_2027)} por mês, alimentação e transporte não pagam imposto. Os outros subsídios pagam.</span>
        </div>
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
                      ["Remuneração bruta", c.a2026.bruto, m.bruto],
                      ["INSS (3%)", -c.a2026.inss, -m.inss],
                      ["Subsídios que não pagam imposto", -c.a2026.naoSujeito, -m.naoSujeito],
                      ["Rendimento colectável", c.a2026.colectavel, m.colectavel],
                      ["Imposto", -c.a2026.imposto, -m.imposto],
                      ["Salário líquido", c.a2026.liquido, m.liquido],
                    ] as [string, number, number][]).map(([n, a, b], i) => (
                      <tr key={n} className={i === 5 ? "font-semibold" : ""}>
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
        {!tem && <p className="m-0 text-[15px] text-muted">Escreva o salário base para ver o resultado. Os subsídios são opcionais.</p>}
      </div>
    </section>
  );
}
