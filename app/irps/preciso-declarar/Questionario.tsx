"use client";

import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { field, label, pillPrimary, pillQuiet } from "@/lib/ui";

const opcoes = [
  { id: "salario1", nome: "Salário de um só empregador" },
  { id: "salario2", nome: "Salário de dois ou mais empregadores", nota: "Inclui quem mudou de emprego durante o ano." },
  { id: "conta_propria", nome: "Trabalho por conta própria ou vendas", nota: "Serviços, comércio, redes sociais, plataformas." },
  { id: "rendas", nome: "Rendas de casa ou terreno" },
  { id: "capitais", nome: "Juros de depósitos ou dividendos" },
  { id: "venda", nome: "Vendi uma casa, terreno, acções ou criptoactivos" },
  { id: "isento", nome: "Todos os meus rendimentos ficaram abaixo de 150 000 Kz por mês" },
] as const;
type Opcao = (typeof opcoes)[number]["id"];

type Evento = { data: string; titulo: string; texto: string };
const EVENTOS: Record<string, Evento> = {
  rendas: { data: "2028-01-31", titulo: "Senhorios: declarar as rendas de 2027", texto: "Até ao último dia de Janeiro: declarar as rendas combinadas e recebidas em 2027 (Código do IRPS, art. 55.º)." },
  facturas: { data: "2028-03-10", titulo: "Confirmar facturas de saúde, educação e renda no Portal da AGT", texto: "Até 10 de Março: sem esta confirmação perde a dedução (Código do IRPS, art. 47.º, n.º 7)." },
  declaracao: { data: "2028-03-15", titulo: "Entregar a declaração anual do IRPS (rendimentos de 2027)", texto: "Prazo: 15 de Março (Código do IRPS, art. 51.º)." },
  pagamento: { data: "2028-03-31", titulo: "Pagar o IRPS ou a 1.ª de 6 prestações", texto: "Até ao último dia útil de Março. Pode pagar em 6 prestações mensais sem juros (Código do IRPS, art. 57.º)." },
};
const dataLonga = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString("pt-AO", { day: "numeric", month: "long", year: "numeric" });

function descarregarCalendario(eventos: Evento[]) {
  const agora = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const esc = (s: string) => s.replace(/[,;\\]/g, (c) => `\\${c}`);
  const linhas = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Wiva//Calendario IRPS//PT", "CALSCALE:GREGORIAN"];
  for (const e of eventos) {
    const d = e.data.replace(/-/g, "");
    linhas.push(
      "BEGIN:VEVENT", `UID:irps-${d}-${e.titulo.length}@wiva`, `DTSTAMP:${agora}`, `DTSTART;VALUE=DATE:${d}`,
      `SUMMARY:${esc(e.titulo)}`, `DESCRIPTION:${esc(e.texto)}`,
      "BEGIN:VALARM", "TRIGGER:-P7D", "ACTION:DISPLAY", `DESCRIPTION:${esc(e.titulo)}`, "END:VALARM",
      "BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", `DESCRIPTION:${esc(e.titulo)}`, "END:VALARM",
      "END:VEVENT",
    );
  }
  linhas.push("END:VCALENDAR");
  const url = URL.createObjectURL(new Blob([linhas.join("\r\n")], { type: "text/calendar;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "calendario-irps-wiva.ics";
  a.click();
  URL.revokeObjectURL(url);
}

export function Questionario() {
  const [sel, setSel] = useState<Set<Opcao>>(new Set());
  const [visto, setVisto] = useState(false);
  const tem = (o: Opcao) => sel.has(o);
  const alternar = (o: Opcao) => {
    const n = new Set(sel);
    if (n.has(o)) n.delete(o); else n.add(o);
    setSel(n);
    setVisto(false);
  };

  const obrigado = tem("salario2") || tem("conta_propria") || tem("rendas");
  const motivos: string[] = [];
  if (tem("salario2")) motivos.push("Recebeu salário de mais de uma entidade patronal no ano (art. 52.º, n.º 3). Veja o acerto estimado na ferramenta «Dois empregos ou mais».");
  if (tem("conta_propria")) motivos.push("Tem rendimentos por conta própria (categoria B).");
  if (tem("rendas")) motivos.push("Recebeu rendas (categoria D).");

  const eventos: Evento[] = [
    ...(tem("rendas") ? [EVENTOS.rendas] : []),
    EVENTOS.facturas,
    EVENTOS.declaracao,
    ...(obrigado ? [EVENTOS.pagamento] : []),
  ];

  return (
    <section className="flex flex-col gap-8">
      <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
        <legend className="mb-3 text-[19px] font-semibold">Que rendimentos teve em 2027? Marque todos.</legend>
        {opcoes.map((o) => (
          <label key={o.id} className={`flex min-h-12 cursor-pointer items-start gap-3 rounded-[4px] border px-4 py-3 text-[15px] leading-[22px] ${tem(o.id) ? "border-primary bg-primary-soft" : "border-line bg-bg hover:bg-surface"}`}>
            <input type="checkbox" checked={tem(o.id)} onChange={() => alternar(o.id)} className="mt-0.5 size-5 shrink-0 accent-[var(--primary)]" />
            <span>{o.nome}{"nota" in o && <span className="block text-[13px] text-muted">{o.nota}</span>}</span>
          </label>
        ))}
      </fieldset>

      <div>
        <button type="button" className={pillPrimary} onClick={() => setVisto(true)} disabled={sel.size === 0}>Ver resultado</button>
        {sel.size === 0 && <span className="ml-3 text-[13px] text-muted">Marque pelo menos uma opção.</span>}
      </div>

      <div aria-live="polite">
        {visto && sel.size > 0 && (
          <div className="flex flex-col gap-6">
            <div className={`flex flex-col gap-2 rounded-tile p-6 md:p-7 ${obrigado ? "ink bg-bg text-ink" : "bg-surface"}`}>
              <span className="text-sm text-muted">Resultado</span>
              <strong className="text-[28px] leading-8 font-bold tracking-[-0.5px]">
                {obrigado ? "Tem de entregar a declaração do IRPS." : "Não precisa de entregar a declaração."}
              </strong>
              {obrigado ? (
                <ul className="m-0 flex flex-col gap-1 pl-5 text-[15px] leading-[22px]">{motivos.map((m) => <li key={m}>{m}</li>)}</ul>
              ) : (
                <p className="m-0 text-[15px] leading-[22px] text-muted">
                  {tem("isento") ? "Rendimentos abaixo do limite de isenção estão dispensados (art. 52.º, n.º 1, al. b)." : "Quem só recebe salário de um empregador está dispensado (art. 52.º, n.º 1, al. a)."}{" "}
                  Mas pode entregá-la para recuperar dinheiro com as deduções de saúde, educação e renda de casa (art. 52.º, n.º 2).
                </p>
              )}
              {tem("venda") && (
                <p className="m-0 mt-2 rounded-[4px] bg-surface px-4 py-3 text-[15px] leading-[22px] text-ink">
                  Mesmo que esteja dispensado, tem de comunicar a venda de imóveis, acções ou outros valores, com as datas e os valores de compra e venda (art. 51.º, n.º 2).
                </p>
              )}
              {tem("capitais") && (
                <p className="m-0 mt-2 rounded-[4px] bg-surface px-4 py-3 text-[15px] leading-[22px] text-ink">
                  Juros e dividendos já pagam 10% retidos pelo banco ou pela empresa, a título definitivo (art. 38.º, n.º 9). Pode juntá-los à declaração se lhe for favorável (art. 5.º, n.º 3).
                </p>
              )}
            </div>

            <div className="flex flex-col gap-3">
              <h2 className="m-0 text-[22px] leading-7 font-bold">Os seus prazos</h2>
              <ul className="m-0 flex list-none flex-col gap-0 p-0">
                {eventos.map((e) => (
                  <li key={e.data} className="flex flex-col gap-0.5 border-b border-line py-3 last:border-b-0 sm:flex-row sm:gap-6">
                    <span className="num w-[170px] shrink-0 font-semibold">{dataLonga(e.data)}</span>
                    <span><span className="block">{e.titulo}</span><span className="text-[13px] text-muted">{e.texto}</span></span>
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-2">
                <button type="button" className={pillQuiet} onClick={() => descarregarCalendario(eventos)}>Adicionar ao meu calendário</button>
              </div>
              <span className="text-[13px] text-muted">Descarrega um ficheiro que abre no calendário do telemóvel, com avisos 7 dias e 1 dia antes de cada prazo.</span>
            </div>

            <Lembretes perfis={[...sel]} />
          </div>
        )}
      </div>
    </section>
  );
}

function Lembretes({ perfis }: { perfis: string[] }) {
  const [contacto, setContacto] = useState("");
  const [aceito, setAceito] = useState(false);
  const [estado, setEstado] = useState<"" | "a_enviar" | "feito" | "erro">("");
  const [erro, setErro] = useState("");

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    const c = contacto.trim();
    const email = c.includes("@");
    const digitos = c.replace(/[^\d]/g, "");
    if (email ? !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c) : digitos.length < 9) {
      setErro("Escreva um email válido ou um número de WhatsApp com pelo menos 9 algarismos.");
      return;
    }
    if (!aceito) {
      setErro("Marque a autorização para podermos enviar os lembretes.");
      return;
    }
    setErro("");
    setEstado("a_enviar");
    const { error } = await supabaseBrowser().from("lembretes").insert({
      contacto: email ? c.toLowerCase() : `+${digitos.startsWith("244") ? digitos : `244${digitos}`}`,
      canal: email ? "email" : "whatsapp",
      perfis,
      origem: "irps/preciso-declarar",
      consentimento: true,
    });
    // 23505: o contacto já estava inscrito, o que para o visitante é o mesmo que ficar inscrito.
    setEstado(error && error.code !== "23505" ? "erro" : "feito");
  };

  if (estado === "feito") {
    return <p role="status" className="m-0 rounded-tile bg-primary-soft p-6 text-[17px]">Feito. Vamos avisá-lo antes de cada prazo do IRPS.</p>;
  }
  return (
    <form onSubmit={enviar} noValidate className="flex flex-col gap-3 rounded-tile bg-surface p-6 md:p-7">
      <h2 className="m-0 text-[22px] leading-7 font-bold">Prefere que o avisemos?</h2>
      <p className="m-0 text-[15px] leading-[22px] text-muted">Enviamos um lembrete antes de cada prazo. Só isso, sem publicidade. Pode cancelar quando quiser.</p>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="contacto" className={label}>Email ou número de WhatsApp</label>
        <input id="contacto" value={contacto} onChange={(e) => { setContacto(e.target.value); setErro(""); }} autoComplete="email" placeholder="nome@email.com ou 923 000 000" className={field} aria-describedby="erro-lembrete" maxLength={120} />
      </div>
      <label className="flex cursor-pointer items-start gap-3 text-[15px] leading-[22px]">
        <input type="checkbox" checked={aceito} onChange={(e) => { setAceito(e.target.checked); setErro(""); }} className="mt-0.5 size-5 shrink-0 accent-[var(--primary)]" />
        Autorizo a Wiva a usar este contacto apenas para lembretes de prazos fiscais.
      </label>
      <p id="erro-lembrete" aria-live="polite" className="m-0 text-[13px] text-error">{erro || (estado === "erro" ? "Não foi possível guardar. Tente de novo." : "")}</p>
      <div><button type="submit" className={pillPrimary} disabled={estado === "a_enviar"}>{estado === "a_enviar" ? "A guardar…" : "Quero receber lembretes"}</button></div>
    </form>
  );
}
