import type { Metadata } from "next";
import { SimuladorSubsidio } from "./Simulador";
import { AvisoLegal, CabecalhoIrps, ConviteRecibo, Moldura, OutrasFerramentas } from "@/components/irps/Pecas";
import { h2 } from "@/lib/ui";

export const metadata: Metadata = {
  title: "Subsídio de Natal e de férias com o IRPS (taxa de 10%)",
  description: "Calcule o subsídio de Natal e de férias líquido em 2027. Com o novo IRPS pagam uma taxa fixa de 10% até ao valor do salário-base.",
  alternates: { canonical: "/irps/natal-ferias" },
};

export default function NatalFerias() {
  return (
    <Moldura>
      <CabecalhoIrps
        titulo="Subsídio de Natal"
        italico="e de férias."
        intro="Desde 2027 estes subsídios pagam uma taxa fixa de 10%, separada do salário do mês. Veja quanto recebe."
      />
      <SimuladorSubsidio />
      <section className="flex flex-col gap-3">
        <h2 className={h2}>O que diz a lei</h2>
        <ul className="m-0 flex flex-col gap-1.5 pl-5 text-[15px] leading-[22px]">
          <li>Os subsídios de férias e de Natal são tributados à taxa autónoma de 10% (art. 39.º, n.º 1).</li>
          <li>A taxa aplica-se aos subsídios que não excedam 100% do salário-base (art. 39.º, n.º 2).</li>
          <li>O INSS de 3% continua a ser descontado. O imposto calcula-se sobre o valor depois do INSS (art. 24.º).</li>
          <li>Se o recibo de Junho ou de Dezembro aplicar a tabela mensal ao subsídio, está a reter a mais.</li>
        </ul>
        <AvisoLegal />
      </section>
      <ConviteRecibo />
      <OutrasFerramentas actual="/irps/natal-ferias" />
    </Moldura>
  );
}
