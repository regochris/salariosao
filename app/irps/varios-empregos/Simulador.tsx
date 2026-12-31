"use client";

import { useState } from "react";
import { CampoDinheiro } from "@/components/CampoDinheiro";
import { Linha, Privado } from "@/components/irps/Pecas";
import { calcularVariosEmpregos } from "@/lib/impostos";
import { formatKz } from "@/lib/format";
import { label, pillQuiet } from "@/lib/ui";

type Emprego = { bruto: number; alimentacao: number; transporte: number };
const vazio = (): Emprego => ({ bruto: 0, alimentacao: 0, transporte: 0 });
const MAXIMO = 4;

export function SimuladorVariosEmpregos() {
  const [empregos, setEmpregos] = useState<Emprego[]>([vazio(), vazio()]);
  const actualizar = (i: number, e: Partial<Emprego>) => setEmpregos(empregos.map((x, j) => (j === i ? { ...x, ...e } : x)));

  // O bruto inclui a alimentação e o transporte: para o cálculo separamo-los do resto.
  const entradas = empregos
    .filter((e) => e.bruto > 0)
    .map((e) => {
      const alimentacao = Math.min(e.alimentacao, e.bruto);
      const transporte = Math.min(e.transporte, e.bruto - alimentacao);
      return { base: e.bruto - alimentacao - transporte, alimentacao, transporte };
    });
  const r = calcularVariosEmpregos(entradas);
  const tem = entradas.length >= 2;

  return (
    <section className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1.1fr] lg:gap-10">
      <form className="flex flex-col gap-4" onSubmit={(e) => e.preventDefault()} aria-label="Salários de cada emprego">
        {empregos.map((e, i) => (
          <fieldset key={i} className="m-0 flex flex-col gap-3 rounded-[4px] border border-line p-4">
            <legend className="px-1 text-[15px] font-semibold">{i + 1}.º emprego</legend>
            <div className="flex flex-col gap-1.5">
              <label htmlFor={`bruto-${i}`} className={label}>Salário bruto total</label>
              <CampoDinheiro id={`bruto-${i}`} valor={e.bruto} onValor={(v) => actualizar(i, { bruto: v })} placeholder="No recibo: «ilíquido» ou «total de abonos»" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label htmlFor={`alim-${i}`} className="text-[13px] text-muted">Dos quais, alimentação</label>
                <CampoDinheiro id={`alim-${i}`} valor={e.alimentacao} onValor={(v) => actualizar(i, { alimentacao: v })} placeholder="0" />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor={`transp-${i}`} className="text-[13px] text-muted">Dos quais, transporte</label>
                <CampoDinheiro id={`transp-${i}`} valor={e.transporte} onValor={(v) => actualizar(i, { transporte: v })} placeholder="0" />
              </div>
            </div>
            {empregos.length > 2 && (
              <button type="button" onClick={() => setEmpregos(empregos.filter((_, j) => j !== i))} className="btn self-start text-[13px] text-error">Remover este emprego</button>
            )}
          </fieldset>
        ))}
        {empregos.length < MAXIMO && (
          <button type="button" onClick={() => setEmpregos([...empregos, vazio()])} className={`${pillQuiet} self-start`}>+ Juntar outro emprego</button>
        )}
        <Privado />
      </form>

      <div aria-live="polite" className="flex flex-col gap-4">
        <div className={`flex flex-col gap-1 rounded-tile p-6 md:p-7 ${tem && r.acerto > 0 ? "ink bg-bg text-ink" : "bg-surface"}`}>
          <span className="text-sm text-muted">Acerto estimado na declaração de Março de 2028</span>
          <span className="num text-[44px] leading-[48px] font-semibold tracking-[-0.8px] md:text-[56px] md:leading-[60px]">
            {!tem ? "— Kz" : r.acerto > 0 ? `${formatKz(r.acerto)}` : r.acerto < 0 ? formatKz(-r.acerto) : "0 Kz"}
          </span>
          <span className="text-[17px] text-muted">
            {!tem
              ? "Escreva o salário bruto de pelo menos dois empregos."
              : r.acerto > 0
                ? `A pagar a mais, além do que os empregadores retêm. Cerca de ${formatKz(Math.round(r.acerto / 12))} por mês.`
                : r.acerto < 0
                  ? "A receber de volta."
                  : "Os empregadores já retêm o valor certo."}
          </span>
        </div>

        {tem && (
          <div className="rounded-tile border border-line px-5 py-2">
            {r.empregos.map((m, i) => (
              <Linha key={i} nome={`${i + 1}.º emprego retém por mês`} nota={m.imposto ? `${m.escalao}.º escalão` : "isento"} valor={m.imposto} />
            ))}
            <Linha nome="Total retido no ano" nota="12 meses" valor={r.retidoAno} />
            <Linha nome="IRPS devido no ano" nota={`todos os salários juntos, ${r.escalaoAno}.º escalão da Tabela Geral`} valor={r.impostoAno} />
            <Linha nome={r.acerto >= 0 ? "Diferença a pagar" : "Diferença a receber"} valor={Math.abs(r.acerto)} forte />
          </div>
        )}

        {tem && r.acerto > 0 && (
          <p className="m-0 rounded-[4px] bg-primary-soft px-4 py-3 text-[15px] leading-[22px]">
            Porquê? Cada empregador aplica a tabela como se fosse o seu único salário, e cada um deixa isentos os primeiros 150 000 Kz. Na
            declaração os salários somam-se e essa isenção só conta uma vez. Pode pagar a diferença em 6 prestações mensais sem juros, a primeira
            até ao último dia útil de Março (art. 57.º). Guardar {formatKz(Math.round(r.acerto / 12))} por mês evita a surpresa.
          </p>
        )}
        {tem && (
          <p className="m-0 text-[13px] leading-[18px] text-muted">
            Estimativa para 12 meses iguais, sem subsídios de Natal e de férias. O limite de 43 000 Kz da alimentação e do transporte conta uma só vez,
            somando os empregos. É a nossa leitura dos art. 29.º, 38.º e 52.º da Lei n.º 12/26, a confirmar quando a AGT publicar o modelo da declaração.
          </p>
        )}
      </div>
    </section>
  );
}
