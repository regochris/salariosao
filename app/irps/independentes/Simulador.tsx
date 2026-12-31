"use client";

import { useState } from "react";
import { CampoDinheiro } from "@/components/CampoDinheiro";
import { Linha, Privado } from "@/components/irps/Pecas";
import { calcularIndependente, pct, LIMITE_SEM_CONTABILIDADE } from "@/lib/impostos";
import { formatKz } from "@/lib/format";
import { label } from "@/lib/ui";

export function SimuladorIndependente() {
  const [periodo, setPeriodo] = useState<"mes" | "ano">("mes");
  const [empresas, setEmpresas] = useState(0);
  const [outros, setOutros] = useState(0);
  const [vendas, setVendas] = useState(0);
  const f = periodo === "mes" ? 12 : 1;
  const r = calcularIndependente({ servicosEmpresas: empresas * f, servicosOutros: outros * f, vendas: vendas * f });
  const tem = r.facturacao > 0;
  const unidade = periodo === "mes" ? "por mês, em média" : "no ano";

  const botao = (v: "mes" | "ano", nome: string) => (
    <button type="button" aria-pressed={periodo === v} onClick={() => setPeriodo(v)}
      className={`btn min-h-11 rounded-pill text-[15px] text-ink ${periodo === v ? "border-2 border-primary bg-primary-soft font-semibold" : "border border-input bg-bg hover:bg-surface"}`}>
      {nome}
    </button>
  );

  return (
    <section className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1.1fr] lg:gap-10">
      <form className="flex flex-col gap-4" onSubmit={(e) => e.preventDefault()} aria-label="Rendimentos por conta própria">
        <div className="grid grid-cols-2 gap-2" role="group" aria-label="Valores">
          {botao("mes", "Valores por mês")}
          {botao("ano", "Valores por ano")}
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="empresas" className={label}>Serviços pagos por empresas</label>
          <CampoDinheiro id="empresas" valor={empresas} onValor={setEmpresas} placeholder="0" />
          <span className="text-xs leading-4 text-muted">Empresas, ONG e instituições com contabilidade retêm 6,5% quando pagam.</span>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="outros" className={label}>Serviços pagos por particulares ou do estrangeiro</label>
          <CampoDinheiro id="outros" valor={outros} onValor={setOutros} placeholder="0" />
          <span className="text-xs leading-4 text-muted">Clientes particulares, YouTube, TikTok, Instagram, plataformas e clientes de fora de Angola.</span>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="vendas" className={label}>Vendas de produtos</label>
          <CampoDinheiro id="vendas" valor={vendas} onValor={setVendas} placeholder="0" />
          <span className="text-xs leading-4 text-muted">Comércio, loja, venda online. Conta só 30% como rendimento.</span>
        </div>
        <span className="text-[13px] text-muted">Valores {unidade}.</span>
        <Privado />
      </form>

      <div aria-live="polite" className="flex flex-col gap-4">
        <div className="flex flex-col gap-1 rounded-tile bg-surface p-6 md:p-7">
          <span className="text-sm text-muted">IRPS estimado no ano</span>
          <span className="num text-[44px] leading-[48px] font-semibold tracking-[-0.8px] md:text-[56px] md:leading-[60px]">{tem ? formatKz(r.imposto) : "— Kz"}</span>
          {tem && <span className="num text-[17px] text-muted">Taxa efectiva de {pct(r.taxaEfectiva)} sobre {formatKz(r.facturacao)} facturados</span>}
        </div>
        {tem && (
          <div className="rounded-tile border border-line px-5 py-2">
            <Linha nome="Retido pelas empresas (6,5%)" nota="definitivo" valor={r.retencao} />
            <Linha nome="Rendimento sujeito à Tabela Geral" nota="serviços sem retenção + 30% das vendas" valor={r.colectavelTabela} />
            <Linha nome="A pagar na declaração de Março" nota={r.impostoTabela === 0 ? "abaixo de 1 800 000 Kz por ano: isento" : `${r.escalao}.º escalão`} valor={r.impostoTabela} />
            <Linha nome="Fica consigo, depois do IRPS" valor={r.liquido} forte />
          </div>
        )}
        {tem && r.impostoTabela > 0 && (
          <p className="m-0 rounded-[14px] bg-primary-soft px-4 py-3 text-[15px] leading-[22px]">
            Pode pagar {formatKz(r.impostoTabela)} em 6 prestações mensais sem juros, a primeira até ao último dia útil de Março (art. 57.º).
            Por mês, guarde cerca de {formatKz(Math.round(r.impostoTabela / 12))} ao longo do ano.
          </p>
        )}
        {tem && r.acimaLimite && (
          <p role="alert" className="m-0 rounded-[14px] border border-warning/50 px-4 py-3 text-[15px] leading-[22px]">
            Acima de {formatKz(LIMITE_SEM_CONTABILIDADE)} por ano deixa de poder usar o regime sem contabilidade (art. 27.º). Este cálculo
            deixa de servir: fale com um contabilista.
          </p>
        )}
      </div>
    </section>
  );
}
