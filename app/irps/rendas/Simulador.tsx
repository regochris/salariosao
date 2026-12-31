"use client";

import { useState } from "react";
import { CampoDinheiro } from "@/components/CampoDinheiro";
import { Linha, Privado } from "@/components/irps/Pecas";
import { calcularRendas, TAXA_RENDAS } from "@/lib/impostos";
import { formatKz } from "@/lib/format";
import { field, label } from "@/lib/ui";

export function SimuladorRendas() {
  const [renda, setRenda] = useState(0);
  const [meses, setMeses] = useState(12);
  const [despesas, setDespesas] = useState(0);
  const [empresa, setEmpresa] = useState(false);
  const r = calcularRendas({ rendaMensal: renda, meses, despesas, inquilinoEmpresa: empresa });
  const tem = r.rendaAnual > 0;
  const definitivo = Math.round(r.colectavel * TAXA_RENDAS);

  return (
    <section className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1.1fr] lg:gap-10">
      <form className="flex flex-col gap-4" onSubmit={(e) => e.preventDefault()} aria-label="Dados da renda">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="renda" className={label}>Renda mensal recebida</label>
          <CampoDinheiro id="renda" valor={renda} onValor={setRenda} grande placeholder="Ex.: 250 000" />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="meses" className={label}>Meses arrendados no ano</label>
          <select id="meses" className={field} value={meses} onChange={(e) => setMeses(Number(e.target.value))}>
            {Array.from({ length: 12 }, (_, i) => 12 - i).map((m) => <option key={m} value={m}>{m} {m === 1 ? "mês" : "meses"}</option>)}
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="despesas" className={label}>Despesas de manutenção e conservação no ano <span className="font-normal text-muted">(opcional)</span></label>
          <CampoDinheiro id="despesas" valor={despesas} onValor={setDespesas} placeholder="Obras, reparações, pintura…" />
          <span className="text-xs leading-4 text-muted">Pagas por si e com factura. Abatem até 40% da renda (art. 33.º).</span>
        </div>
        <label className="flex min-h-11 cursor-pointer items-start gap-3 text-[15px] leading-[22px]">
          <input type="checkbox" checked={empresa} onChange={(e) => setEmpresa(e.target.checked)} className="mt-1 size-5 accent-[var(--primary)]" />
          <span>O inquilino é uma empresa ou instituição <span className="block text-[13px] text-muted">Quem tem contabilidade retém 10% quando paga a renda.</span></span>
        </label>
        <Privado />
      </form>

      <div aria-live="polite" className="flex flex-col gap-4">
        <div className="flex flex-col gap-1 rounded-tile bg-surface p-6 md:p-7">
          <span className="text-sm text-muted">Rendimento colectável no ano</span>
          <span className="num text-[44px] leading-[48px] font-semibold tracking-[-0.8px] md:text-[56px] md:leading-[60px]">{tem ? formatKz(r.colectavel) : "— Kz"}</span>
          {tem && <span className="num text-[17px] text-muted">{formatKz(r.rendaAnual)} de rendas − {formatKz(r.deducao)} de despesas</span>}
        </div>
        {tem && (
          <div className="flex flex-col gap-3">
            <div className="rounded-tile border border-line px-5 py-2">
              <strong className="block pt-2 text-[15px] font-semibold">Se os 10% forem o imposto final</strong>
              <Linha nome="IRPS (10%)" valor={definitivo} />
              <Linha nome="Fica consigo" valor={r.rendaAnual - definitivo} forte />
            </div>
            <div className="rounded-tile border border-line px-5 py-2">
              <strong className="block pt-2 text-[15px] font-semibold">Se as rendas forem liquidadas pela Tabela Geral</strong>
              <Linha nome="IRPS no ano" nota={r.impostoAnual === 0 ? "isento até 1 800 000 Kz" : `${r.escalao}.º escalão`} valor={r.impostoAnual} />
              {empresa && <Linha nome="Já retido pelo inquilino" valor={r.retencao} />}
              {empresa && (
                <Linha nome={r.aPagarNaDeclaracao >= 0 ? "A pagar na declaração" : "A receber de volta"} valor={Math.abs(r.aPagarNaDeclaracao)} forte />
              )}
              {!empresa && <Linha nome="Fica consigo" valor={r.liquido} forte />}
            </div>
            <p className="m-0 text-[13px] leading-[18px] text-muted">
              A lei fixa a retenção de 10% nas rendas (art. 38.º, n.º 10), mas não diz se esse valor é definitivo, como faz para outros
              rendimentos. Mostramos os dois cenários até a AGT esclarecer.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
