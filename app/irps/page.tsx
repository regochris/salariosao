import type { Metadata } from "next";
import Link from "next/link";
import { AvisoLegal, CabecalhoIrps, Moldura } from "@/components/irps/Pecas";
import { PartilharFerramenta } from "@/components/irps/Partilhar";
import { compararAnos } from "@/lib/impostos";
import { formatKz } from "@/lib/format";
import { h2, pillPrimary } from "@/lib/ui";

export const metadata: Metadata = {
  title: "IRPS 2027 — calculadoras e prazos do novo imposto",
  description:
    "Tudo sobre o novo IRPS (Lei n.º 12/26): calcule o salário líquido, o subsídio de Natal e de férias, o imposto por conta própria e sobre rendas, verifique o recibo e veja se tem de declarar.",
  alternates: { canonical: "/irps" },
};

// Ícones de traço, em caixas rectas (DESIGN.md: cantos quase rectos).
const icones: Record<string, string> = {
  salario: "M3 7h18v12H3zM3 11h18M7 15h4",
  natal: "M4 11h16v10H4zM2 7h20v4H2zM12 7v14M12 7c-2-4-6-4-6-1s6 1 6 1M12 7c2-4 6-4 6-1s-6 1-6 1",
  independentes: "M4 5h16v11H4zM2 20h20M9 16v4M15 16v4",
  rendas: "M3 10.5 12 3l9 7.5V21H3zM9 21v-6h6v6",
  declarar: "M5 4h14v17H5zM9 2v4M15 2v4M5 9h14M9 14l2 2 4-4",
  recibo: "M6 2h12v20l-3-2-3 2-3-2-3 2zM9 7h6M9 11h6M9 15h3",
  empregos: "M3 8h8v13H3zM13 3h8v18h-8zM6 12h2M6 16h2M16 7h2M16 11h2M16 15h2",
};

function Icone({ d }: { d: string }) {
  return (
    <span aria-hidden className="flex size-11 items-center justify-center rounded-[2px] bg-bg text-primary">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="square" strokeLinejoin="miter"><path d={d} /></svg>
    </span>
  );
}

const ferramentas = [
  { href: "/irps/natal-ferias", icone: "natal", nome: "Subsídio de Natal e de férias", para: "Trabalhadores", texto: "Quanto recebe com a nova taxa fixa de 10%." },
  { href: "/irps/varios-empregos", icone: "empregos", nome: "Dois empregos ou mais", para: "Quem acumula empregos", texto: "Quanto pode ter de pagar a mais na declaração de Março." },
  { href: "/irps/independentes", icone: "independentes", nome: "Trabalho por conta própria", para: "Freelancers, vendedores, criadores de conteúdo", texto: "Quanto paga no ano e quanto guardar por mês." },
  { href: "/irps/rendas", icone: "rendas", nome: "Rendas de casa", para: "Senhorios", texto: "O imposto sobre as rendas e as obrigações do senhorio." },
  { href: "/irps/preciso-declarar", icone: "declarar", nome: "Preciso de declarar?", para: "Todos", texto: "Questionário de 1 minuto, prazos e lembretes." },
  { href: "/irps/verificar-recibo", icone: "recibo", nome: "Verificar o recibo", para: "Trabalhadores", texto: "Saiba se lhe estão a reter IRPS a mais e o que pedir aos recursos humanos." },
];

export default function Irps() {
  const exemplo = compararAnos({ base: 300_000 });
  return (
    <Moldura>
      <CabecalhoIrps
        etiqueta="Lei n.º 12/26 · em vigor desde 1 de Janeiro de 2027"
        titulo="O novo IRPS."
        italico="O que quer calcular?"
        intro="O IRPS substitui o IRT e muda o imposto sobre salários, subsídios, trabalho por conta própria e rendas. Escolha a ferramenta."
      />

      <section aria-label="Ferramentas do IRPS" className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
        <Link href="/irps/calculadora" className="card ink flex flex-col justify-between gap-8 rounded-tile bg-bg p-6 text-ink md:col-span-2 md:p-8 lg:col-span-3 lg:flex-row lg:items-end">
          <div className="flex flex-col gap-3">
            <Icone d={icones.salario} />
            <span className="text-[13px] font-semibold tracking-[0.2px] text-muted uppercase">Mais usada · Trabalhadores</span>
            <strong className="text-[28px] leading-8 font-bold tracking-[-0.5px] md:text-[40px] md:leading-[44px]">Salário líquido em 2027</strong>
            <span className="max-w-[44ch] text-[17px] leading-[25px] text-muted">Quanto recebe por mês com o IRPS e quanto passa a ganhar a mais do que com o IRT de 2026.</span>
          </div>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div aria-hidden className="flex flex-col gap-0.5 rounded-[4px] bg-surface px-5 py-4">
              <span className="text-[13px] text-muted">Exemplo: salário base de 300 000 Kz</span>
              <span className="num text-[26px] leading-8 font-semibold">{formatKz(exemplo.a2027.liquido)}</span>
              <span className="num text-[15px] font-semibold text-success">+ {formatKz(exemplo.diferencaMes)} por mês</span>
            </div>
            <span className={pillPrimary}>Calcular o meu salário</span>
          </div>
        </Link>

        {ferramentas.map((f) => (
          <Link key={f.href} href={f.href} className="card flex flex-col gap-3 rounded-tile bg-surface p-6 text-ink">
            <Icone d={icones[f.icone]} />
            <span className="text-[13px] font-semibold tracking-[0.2px] text-muted uppercase">{f.para}</span>
            <strong className="text-[21px] leading-[26px] font-bold">{f.nome}</strong>
            <span className="text-[15px] leading-[22px] text-muted">{f.texto}</span>
            <span className="mt-auto pt-2 text-primary">Abrir ›</span>
          </Link>
        ))}
      </section>

      <section className="flex flex-col gap-4">
        <h2 className={h2}>O que muda em 2027, em resumo</h2>
        <ul className="m-0 grid list-none grid-cols-1 gap-x-10 gap-y-0 p-0 md:grid-cols-2">
          {[
            ["Salários", "6 escalões em vez de 11, isento até 150 000 Kz por mês."],
            ["Subsídios", "Alimentação e transporte sem imposto até 43 000 Kz cada."],
            ["Natal e férias", "Taxa fixa de 10%, até ao valor do salário base."],
            ["Deduções", "Saúde, educação e renda de casa dão reembolso na declaração."],
            ["Conta própria", "Retenção de 6,5% nos serviços pagos por empresas."],
            ["Rendas", "Retenção de 10% e dedução de despesas até 40%."],
          ].map(([t, d]) => (
            <li key={t} className="flex flex-col gap-0.5 border-b border-line py-3">
              <strong className="font-semibold">{t}</strong>
              <span className="text-[15px] leading-[22px] text-muted">{d}</span>
            </li>
          ))}
        </ul>
        <p className="m-0 text-[15px]">
          Veja também a <Link href="/irps/calculadora#tabela">tabela oficial de retenção</Link> e o <Link href="/irps/salario">salário líquido para cada valor</Link>.
        </p>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className={h2}>Conhece alguém que vai querer saber?</h2>
        <PartilharFerramenta />
      </section>

      <AvisoLegal />
    </Moldura>
  );
}
