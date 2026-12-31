"use client";

import { useState } from "react";
import { CampoDinheiro } from "@/components/CampoDinheiro";
import { Linha, Privado } from "@/components/irps/Pecas";
import { calcularSubsidio } from "@/lib/impostos";
import { formatKz } from "@/lib/format";
import { label } from "@/lib/ui";

export function SimuladorSubsidio() {
  const [base, setBase] = useState(0);
  const [subsidio, setSubsidio] = useState(0);
  const [mesmoValor, setMesmoValor] = useState(true);
  const valorSubsidio = mesmoValor ? base : subsidio;
  const r = calcularSubsidio(valorSubsidio, base, { base });
  const tem = base > 0 && valorSubsidio > 0;
  const poupanca = r.impostoPelaTabela - r.imposto;

  return (
    <section className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1.1fr] lg:gap-10">
      <form className="flex flex-col gap-4" onSubmit={(e) => e.preventDefault()} aria-label="Dados do subsídio">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="base" className={label}>Salário base mensal</label>
          <CampoDinheiro id="base" valor={base} onValor={setBase} grande placeholder="Ex.: 300 000" />
          <span className="text-xs leading-4 text-muted">O valor que consta no contrato, antes dos descontos.</span>
        </div>
        <label className="flex min-h-11 cursor-pointer items-center gap-3 text-[15px]">
          <input type="checkbox" checked={mesmoValor} onChange={(e) => setMesmoValor(e.target.checked)} className="size-5 accent-[var(--primary)]" />
          O subsídio é igual ao salário base
        </label>
        {!mesmoValor && (
          <div className="flex flex-col gap-1.5">
            <label htmlFor="subsidio" className={label}>Valor do subsídio de Natal ou de férias</label>
            <CampoDinheiro id="subsidio" valor={subsidio} onValor={setSubsidio} placeholder="Ex.: 300 000" />
          </div>
        )}
        <Privado />
      </form>

      <div aria-live="polite" className="flex flex-col gap-4">
        <div className="flex flex-col gap-1 rounded-tile bg-surface p-6 md:p-7">
          <span className="text-sm text-muted">Subsídio líquido</span>
          <span className="num text-[44px] leading-[48px] font-semibold tracking-[-0.8px] md:text-[56px] md:leading-[60px]">{tem ? formatKz(r.liquido) : "— Kz"}</span>
          {tem && poupanca > 0 && (
            <span className="num text-[17px] font-semibold text-success">Paga menos {formatKz(poupanca)} do que pagaria se fosse tributado pela tabela mensal</span>
          )}
        </div>
        {tem && (
          <div className="rounded-tile border border-line px-5 py-2">
            <Linha nome="Subsídio bruto" valor={r.subsidio} />
            <Linha nome="INSS (3%)" valor={r.inss} negativo />
            <Linha nome="IRPS à taxa de 10%" nota={`sobre ${formatKz(r.parteTaxaAutonoma)}`} valor={r.impostoTaxaAutonoma} negativo />
            {r.excesso > 0 && <Linha nome="IRPS sobre o excesso" nota={`${formatKz(r.excesso)} acima do salário base, pela tabela`} valor={r.impostoExcesso} negativo />}
            <Linha nome="Subsídio líquido" valor={r.liquido} forte />
          </div>
        )}
        {tem && r.excesso > 0 && (
          <p className="m-0 text-[13px] leading-[18px] text-muted">
            A taxa de 10% só vale até 100% do salário base (art. 39.º, n.º 2). Para a parte acima, a lei não diz expressamente como se tributa:
            estimamos somando-a ao salário do mês e aplicando a tabela de retenção.
          </p>
        )}
      </div>
    </section>
  );
}
