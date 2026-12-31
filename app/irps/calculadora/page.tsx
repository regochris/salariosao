import type { Metadata } from "next";
import Link from "next/link";
import { Calculadora } from "../Calculadora";
import { AvisoLegal, CabecalhoIrps, ConviteRecibo, Moldura, OutrasFerramentas } from "@/components/irps/Pecas";
import { PartilharFerramenta } from "@/components/irps/Partilhar";
import { TabelaRetencao } from "@/components/irps/TabelaOficial";
import { h2 } from "@/lib/ui";

export const metadata: Metadata = {
  title: "Calculadora do IRPS 2027 — salário líquido",
  description:
    "Calcule o salário líquido com o novo IRPS (Lei n.º 12/26) e veja quanto passa a receber a mais do que com o IRT de 2026. Tabela oficial, subsídios e exemplos.",
  alternates: { canonical: "/irps/calculadora" },
};

const n = (v?: string) => (v ? Math.min(Math.max(Number(v.replace(/\D/g, "")) || 0, 0), 1_000_000_000) : undefined);

export default async function CalculadoraIrps({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const inicial = { base: n(sp.base), alimentacao: n(sp.alimentacao), transporte: n(sp.transporte) };

  return (
    <Moldura>
      <CabecalhoIrps
        etiqueta="Lei n.º 12/26 · em vigor desde 1 de Janeiro de 2027"
        titulo="Quanto recebe"
        italico="com o novo IRPS?"
        intro="O IRPS substitui o IRT. Escreva o seu salário e veja o líquido em 2027 e a diferença para 2026."
      />

      <Calculadora inicial={inicial} />

      <ConviteRecibo />

      <section className="flex flex-col gap-4">
        <h2 className={h2}>O que muda no salário em 2027</h2>
        <ul className="m-0 grid list-none grid-cols-1 gap-3 p-0 md:grid-cols-2">
          {[
            ["Menos escalões", "A tabela mensal passa de 11 para 6 escalões. Até 150 000 Kz continua isento."],
            ["Subsídios", "Alimentação e transporte não pagam imposto até 43 000 Kz por mês cada (antes 30 000 Kz)."],
            ["Natal e férias", "Pagam uma taxa fixa de 10%, até ao valor do salário-base."],
            ["Deduções", "Despesas de saúde, educação e renda de casa passam a dar direito a reembolso na declaração anual."],
            ["Seguro de saúde", "O seguro de saúde pago pela empresa não conta como rendimento."],
            ["Declaração", "Quem só tem um empregador não precisa de declarar. Quem tem dois ou mais, ou outros rendimentos, declara até 15 de Março."],
          ].map(([t, d]) => (
            <li key={t} className="rounded-tile bg-surface p-5">
              <strong className="block font-semibold">{t}</strong>
              <span className="text-[15px] leading-[22px] text-muted">{d}</span>
            </li>
          ))}
        </ul>
        <p className="m-0 text-[15px]">
          Outros rendimentos: <Link href="/irps/independentes">trabalho por conta própria</Link>, <Link href="/irps/rendas">rendas</Link>,{" "}
          <Link href="/irps/natal-ferias">subsídio de Natal e férias</Link>.
        </p>
      </section>

      <section id="tabela" className="flex scroll-mt-24 flex-col gap-4">
        <h2 className={h2}>Tabela oficial de retenção</h2>
        <TabelaRetencao />
        <p className="m-0 text-[15px] text-muted">
          Exemplos: <Link href="/irps/salario/150000">150 000 Kz</Link> · <Link href="/irps/salario/200000">200 000 Kz</Link> ·{" "}
          <Link href="/irps/salario/300000">300 000 Kz</Link> · <Link href="/irps/salario/500000">500 000 Kz</Link> ·{" "}
          <Link href="/irps/salario/1000000">1 000 000 Kz</Link>
        </p>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className={h2}>Como calculamos</h2>
        <ol className="m-0 flex flex-col gap-1.5 pl-5 text-[15px] leading-[22px]">
          <li>Somamos o salário base e os subsídios em dinheiro.</li>
          <li>Descontamos o INSS do trabalhador (3%).</li>
          <li>Retiramos a parte dos subsídios de alimentação e transporte que não paga imposto (até 43 000 Kz cada; art. 18.º).</li>
          <li>Aplicamos a tabela de retenção do Anexo II ao que sobra (o rendimento colectável; art. 24.º).</li>
          <li>Para comparar, fazemos o mesmo com a tabela do IRT de 2026 (Lei n.º 14/25) e o limite de 30 000 Kz.</li>
        </ol>
        <AvisoLegal />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className={h2}>Conhece alguém que vai querer saber?</h2>
        <PartilharFerramenta caminho="/irps/calculadora" />
      </section>

      <OutrasFerramentas actual="/irps/calculadora" />
    </Moldura>
  );
}
