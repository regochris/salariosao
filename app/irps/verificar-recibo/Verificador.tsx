"use client";

import { useState } from "react";
import { CampoDinheiro } from "@/components/CampoDinheiro";
import { Linha, Privado } from "@/components/irps/Pecas";
import { calcularMes, verificarRecibo, type ResultadoVerificacao } from "@/lib/impostos";
import { formatKz } from "@/lib/format";
import { label, pillPrimary, pillQuiet } from "@/lib/ui";

const NOMES_MES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
// Meses de Janeiro de 2026 a Dezembro de 2027, do mais recente para o mais antigo.
const MESES = [2027, 2026].flatMap((a) => NOMES_MES.map((n, i) => ({ valor: `${a}-${String(i + 1).padStart(2, "0")}`, nome: `${n} de ${a}` })).reverse());
function mesActual() {
  const d = new Date();
  const v = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  return v < "2026-01" ? "2026-12" : v > "2027-12" ? "2027-12" : v;
}

function textoRh(r: ResultadoVerificacao, ano: 2026 | 2027, nomeMes: string) {
  const linhas = [
    "Bom dia,",
    "",
    ano === 2027
      ? `Revi o meu recibo de vencimento de ${nomeMes} à luz do novo Código do IRPS (Lei n.º 12/26, de 29 de Dezembro, em vigor desde 1 de Janeiro de 2027).`
      : `Revi o meu recibo de vencimento de ${nomeMes} à luz do Código do IRT em vigor em 2026.`,
    `Pelas minhas contas, a retenção de ${ano === 2027 ? "IRPS" : "IRT"} devia ser de ${formatKz(r.esperado.imposto)}, mas foram retidos ${formatKz(r.retido.imposto)}.`,
    ...r.problemas.filter((p) => p.codigo !== "inss").map((p) => `- ${p.titulo} (${p.artigo}).`),
    "",
    "Peço, por favor, que confirmem o cálculo e, se for o caso, façam a correcção no próximo processamento.",
    "",
    "Obrigado.",
  ];
  return linhas.join("\n");
}

export function Verificador({ baseInicial }: { baseInicial?: number }) {
  const [base, setBase] = useState(baseInicial ?? 0);
  const [alimentacao, setAlimentacao] = useState(0);
  const [transporte, setTransporte] = useState(0);
  const [outros, setOutros] = useState(0);
  const [subsidio, setSubsidio] = useState(0);
  const [inss, setInss] = useState(0);
  const [imposto, setImposto] = useState(0);
  const [comSubsidio, setComSubsidio] = useState(false);
  const [r, setR] = useState<ResultadoVerificacao | null>(null);
  const [mes, setMes] = useState(mesActual);
  const ano: 2026 | 2027 = mes < "2027-01" ? 2026 : 2027;
  const nomeMes = MESES.find((m) => m.valor === mes)?.nome ?? "";
  const imp = ano === 2027 ? "IRPS" : "IRT";
  const [erro, setErro] = useState("");
  const [copiado, setCopiado] = useState(false);

  const verificar = (e: React.FormEvent) => {
    e.preventDefault();
    if (base <= 0) { setErro("Escreva o salário base que aparece no recibo."); setR(null); return; }
    setErro("");
    setR(verificarRecibo({ base, alimentacao, transporte, outros, subsidio: comSubsidio ? subsidio : 0, inssRetido: inss, impostoRetido: imposto }, ano));
  };
  const copiar = async () => {
    if (!r) return;
    try { await navigator.clipboard.writeText(textoRh(r, ano, nomeMes)); setCopiado(true); setTimeout(() => setCopiado(false), 2000); } catch { /* sem permissão */ }
  };

  const campo = (id: string, nome: string, v: number, set: (n: number) => void, nota?: string) => (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={label}>{nome}</label>
      <CampoDinheiro id={id} valor={v} onValor={(n) => { set(n); setR(null); }} placeholder="0" />
      {nota && <span className="text-xs leading-4 text-muted">{nota}</span>}
    </div>
  );

  return (
    <section className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1.1fr] lg:gap-10">
      <form className="flex flex-col gap-4" onSubmit={verificar} noValidate aria-label="Valores do recibo">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="mes" className="text-sm leading-5 font-medium">De que mês é o recibo?</label>
          <select id="mes" value={mes} onChange={(e) => { setMes(e.target.value); setR(null); }} className="h-11 w-full rounded-[2px] border border-input bg-bg px-3 text-ink">
            {MESES.map((m) => <option key={m.valor} value={m.valor}>{m.nome}</option>)}
          </select>
          <span className="text-xs leading-4 text-muted">{ano === 2027 ? "Comparamos com o IRPS (Lei n.º 12/26)." : "Até Dezembro de 2026 aplicava-se o IRT. Comparamos com essa tabela."}</span>
        </div>
        <strong className="text-[17px] font-semibold">Copie os valores do seu recibo</strong>
        {campo("base", "Salário base", base, setBase, "O valor do contrato, antes dos descontos.")}
        <div className="grid grid-cols-2 gap-3">
          {campo("alimentacao", "Subsídio de alimentação", alimentacao, setAlimentacao)}
          {campo("transporte", "Subsídio de transporte", transporte, setTransporte)}
        </div>
        {campo("outros", "Outros subsídios e prémios do mês", outros, setOutros, "Renda, risco, turno, comunicações…")}
        <label className="flex min-h-11 cursor-pointer items-center gap-3 text-[15px]">
          <input type="checkbox" checked={comSubsidio} onChange={(e) => { setComSubsidio(e.target.checked); setR(null); }} className="size-5 accent-[var(--primary)]" />
          Este recibo inclui subsídio de Natal ou de férias
        </label>
        {comSubsidio && campo("subsidio", "Subsídio de Natal ou de férias", subsidio, setSubsidio)}
        <div className="grid grid-cols-2 gap-3 border-t border-line pt-4">
          {campo("inss", "INSS descontado", inss, setInss)}
          {campo("imposto", `${imp} descontado`, imposto, setImposto, "Pode aparecer como IRT, IRPS ou «Imposto Rendimento Trabalho».")}
        </div>
        <p aria-live="polite" className="m-0 text-[13px] text-error">{erro}</p>
        <div><button type="submit" className={pillPrimary}>Verificar</button></div>
        <Privado />
      </form>

      <div aria-live="polite" className="flex flex-col gap-4">
        {!r && <p className="m-0 rounded-tile bg-surface p-6 text-[15px] text-muted">O resultado aparece aqui. Comparamos cada valor com a lei em vigor no mês do recibo e procuramos os erros mais comuns.</p>}
        {r && (
          <>
            <div className={`flex flex-col gap-1 rounded-tile p-6 md:p-7 ${r.estado === "a_mais" ? "ink bg-bg text-ink" : "bg-surface"}`}>
              <span className="text-sm text-muted">{imp} de {nomeMes}</span>
              <strong className="text-[28px] leading-8 font-bold tracking-[-0.5px]">
                {r.estado === "certo" ? "A retenção está certa." : r.estado === "a_mais" ? `Estão a reter ${formatKz(r.diferencaImposto)} a mais.` : `Estão a reter ${formatKz(-r.diferencaImposto)} a menos.`}
              </strong>
              {r.estado === "a_mais" && <span className="num text-[17px] text-muted">Se se repetir todos os meses, são {formatKz(r.diferencaImposto * 12)} por ano.</span>}
              {ano === 2026 && (
                <span className="num text-[15px] text-muted">
                  A partir de Janeiro de 2027, com o IRPS, este salário passa a reter cerca de {formatKz(calcularMes({ base, alimentacao, transporte, outros }, 2027).imposto)} por mês. Confirme o recibo de Janeiro.
                </span>
              )}
              {r.estado === "a_menos" && <span className="text-[15px] text-muted">Pode parecer bom, mas a diferença pode ser cobrada mais tarde. Vale a pena confirmar.</span>}
            </div>

            <div className="rounded-tile border border-line px-5 py-2">
              <Linha nome={`${imp} correcto`} valor={r.esperado.imposto} nota={r.esperado.impostoSubsidio ? `inclui ${formatKz(r.esperado.impostoSubsidio)} do subsídio` : undefined} />
              <Linha nome={`${imp} no recibo`} valor={r.retido.imposto} forte />
              <Linha nome="INSS correcto (3%)" valor={r.esperado.inss} />
              <Linha nome="INSS no recibo" valor={r.retido.inss} />
            </div>

            {r.problemas.length > 0 && (
              <div className="flex flex-col gap-3">
                <strong className="text-[17px] font-semibold">O que pode estar errado</strong>
                {r.problemas.map((p) => (
                  <div key={p.codigo} className="rounded-tile bg-surface p-5">
                    <strong className="block font-semibold">{p.titulo}</strong>
                    <span className="block text-[15px] leading-[22px]">{p.texto}</span>
                    <span className="mt-1 block text-[13px] text-muted">{p.artigo}</span>
                  </div>
                ))}
              </div>
            )}
            {r.estado !== "certo" && r.problemas.filter((p) => p.codigo !== "inss").length === 0 && (
              <p className="m-0 text-[15px] leading-[22px] text-muted">
                Não encontrámos um erro típico. Confirme se há componentes do recibo que não indicou (horas extra, prémios, faltas) antes de falar com os recursos humanos.
              </p>
            )}

            {r.estado === "a_mais" && (
              <div className="flex flex-col gap-2 rounded-tile border border-line p-5">
                <strong className="font-semibold">Mensagem para os recursos humanos</strong>
                <pre className="m-0 max-h-[240px] overflow-auto rounded-[4px] bg-surface p-4 font-sans text-[14px] leading-[20px] whitespace-pre-wrap">{textoRh(r, ano, nomeMes)}</pre>
                <div><button type="button" onClick={copiar} className={pillQuiet}>{copiado ? "Mensagem copiada" : "Copiar mensagem"}</button></div>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
