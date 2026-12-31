import type { Metadata } from "next";
import Link from "next/link";
import { CabecalhoIrps, Moldura } from "@/components/irps/Pecas";
import { compararAnos, SALARIOS_PAGINAS } from "@/lib/impostos";
import { formatKz } from "@/lib/format";

export const metadata: Metadata = {
  title: "Tabela de salários líquidos em 2027 (IRPS)",
  description: "Salário líquido em 2027 para cada valor de salário base, com o novo IRPS, e a diferença face a 2026.",
  alternates: { canonical: "/irps/salario" },
};

export default function Salarios() {
  return (
    <Moldura>
      <CabecalhoIrps titulo="Salário bruto" italico="e líquido em 2027." intro="Salário base sem subsídios, com INSS de 3% e IRPS pela tabela de retenção." />
      <div className="overflow-x-auto rounded-tile bg-surface">
        <table className="num w-full min-w-[480px] border-collapse text-[15px]">
          <thead>
            <tr className="text-left text-[13px] text-muted">
              <th scope="col" className="border-b border-line px-5 py-3 font-medium">Salário base</th>
              <th scope="col" className="border-b border-line px-5 py-3 text-right font-medium">Líquido 2027</th>
              <th scope="col" className="border-b border-line px-5 py-3 text-right font-medium">Face a 2026</th>
            </tr>
          </thead>
          <tbody>
            {SALARIOS_PAGINAS.map((v) => {
              const c = compararAnos({ base: v });
              return (
                <tr key={v}>
                  <th scope="row" className="border-b border-line px-5 py-3 text-left font-normal"><Link href={`/irps/salario/${v}`}>{formatKz(v)}</Link></th>
                  <td className="border-b border-line px-5 py-3 text-right font-semibold">{formatKz(c.a2027.liquido)}</td>
                  <td className={`border-b border-line px-5 py-3 text-right ${c.diferencaMes > 0 ? "text-success" : "text-muted"}`}>{c.diferencaMes > 0 ? `+ ${formatKz(c.diferencaMes)}` : "igual"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Moldura>
  );
}
