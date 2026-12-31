import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AvisoLegal, ConviteRecibo, Linha, Moldura, OutrasFerramentas } from "@/components/irps/Pecas";
import { compararAnos, pct, SALARIOS_PAGINAS } from "@/lib/impostos";
import { formatKz } from "@/lib/format";
import { h2, pillPrimary } from "@/lib/ui";

type Params = { params: Promise<{ valor: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  return SALARIOS_PAGINAS.map((v) => ({ valor: String(v) }));
}

const kz = (v: number) => v.toLocaleString("pt-AO");

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { valor } = await params;
  const v = Number(valor);
  const c = compararAnos({ base: v });
  return {
    title: `Salário líquido de ${kz(v)} Kz em 2027 (IRPS)`,
    description: `Com o novo IRPS, um salário base de ${kz(v)} Kz fica em ${kz(c.a2027.liquido)} Kz líquidos por mês${c.diferencaMes > 0 ? `, mais ${kz(c.diferencaMes)} Kz do que em 2026` : ""}. Veja o cálculo do INSS e do IRPS.`,
    alternates: { canonical: `/irps/salario/${v}` },
  };
}

export default async function SalarioValor({ params }: Params) {
  const { valor } = await params;
  const v = Number(valor);
  if (!SALARIOS_PAGINAS.includes(v)) notFound();
  const c = compararAnos({ base: v });
  const m = c.a2027;
  const i = SALARIOS_PAGINAS.indexOf(v);
  const vizinhos = SALARIOS_PAGINAS.slice(Math.max(0, i - 3), i + 4).filter((x) => x !== v);

  return (
    <Moldura>
      <nav aria-label="Caminho" className="text-sm text-muted">
        <Link href="/irps">IRPS</Link> / Salário de {kz(v)} Kz
      </nav>
      <header className="flex flex-col gap-3">
        <h1 className="m-0 text-[34px] leading-[38px] font-bold tracking-[-0.7px] md:text-5xl md:leading-[52px] md:tracking-[-1px]">
          Salário líquido de {kz(v)} Kz em 2027
        </h1>
        <p className="m-0 max-w-[62ch] text-[19px] leading-[28px] text-muted">
          Com o novo IRPS, quem tem um salário base de {formatKz(v)} recebe <strong className="text-ink">{formatKz(m.liquido)}</strong> líquidos por mês
          {c.diferencaMes > 0 ? <>, mais <strong className="text-success">{formatKz(c.diferencaMes)}</strong> do que com o IRT de 2026 ({formatKz(c.diferencaAno)} por ano).</> : m.imposto === 0 ? ". Este salário está isento de IRPS, como já estava de IRT." : "."}
        </p>
      </header>

      <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-tile bg-surface px-5 py-3">
          <h2 className="m-0 pt-2 pb-1 text-[17px] font-semibold">2027 · IRPS</h2>
          <Linha nome="Salário base" valor={m.bruto} />
          <Linha nome="INSS (3%)" valor={m.inss} negativo />
          <Linha nome="IRPS" nota={m.imposto ? `${m.escalao}.º escalão, ${pct(m.taxaMarginal, 0)}` : "isento"} valor={m.imposto} negativo />
          <Linha nome="Salário líquido" valor={m.liquido} forte />
        </div>
        <div className="rounded-tile border border-line px-5 py-3">
          <h2 className="m-0 pt-2 pb-1 text-[17px] font-semibold text-muted">2026 · IRT</h2>
          <Linha nome="Salário base" valor={c.a2026.bruto} />
          <Linha nome="INSS (3%)" valor={c.a2026.inss} negativo />
          <Linha nome="IRT" valor={c.a2026.imposto} negativo />
          <Linha nome="Salário líquido" valor={c.a2026.liquido} forte />
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <p className="m-0 text-[15px] leading-[22px]">
          Taxa efectiva de IRPS: {pct(m.taxaEfectiva)} do salário. Se também recebe subsídio de alimentação ou de transporte, até 43 000 Kz
          de cada um não paga imposto e o líquido sobe.
        </p>
        <div><Link href={`/irps/calculadora?base=${v}`} className={pillPrimary}>Calcular com os meus subsídios</Link></div>
      </section>

      <ConviteRecibo partilharHref={`/partilhar?base=${v}&seguinte=/irps/verificar-recibo`} />

      <section className="flex flex-col gap-3">
        <h2 className={h2}>Outros valores</h2>
        <div className="flex flex-wrap gap-2">
          {vizinhos.map((x) => (
            <Link key={x} href={`/irps/salario/${x}`} className="plain num rounded-pill bg-surface px-4 py-2 text-[15px] text-ink hover:bg-surface-2">{kz(x)} Kz</Link>
          ))}
        </div>
        <AvisoLegal />
      </section>

      <OutrasFerramentas actual="" />
    </Moldura>
  );
}
