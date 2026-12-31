import type { Metadata } from "next";
import Link from "next/link";
import { SimuladorRendas } from "./Simulador";
import { AvisoLegal, CabecalhoIrps, Moldura, OutrasFerramentas } from "@/components/irps/Pecas";
import { h2 } from "@/lib/ui";

export const metadata: Metadata = {
  title: "IRPS sobre rendas de casa em 2027 (senhorios)",
  description: "Calcule o IRPS sobre as rendas que recebe: retenção de 10%, dedução de despesas até 40% e as obrigações do senhorio com o novo Código do IRPS.",
  alternates: { canonical: "/irps/rendas" },
};

export default function Rendas() {
  return (
    <Moldura>
      <CabecalhoIrps
        titulo="Arrenda"
        italico="uma casa?"
        intro="Desde 2027 as rendas passam a ser tributadas no IRPS. Veja quanto paga e o que tem de fazer como senhorio."
      />
      <SimuladorRendas />
      <section className="flex flex-col gap-3">
        <h2 className={h2}>Obrigações do senhorio</h2>
        <ul className="m-0 flex flex-col gap-1.5 pl-5 text-[15px] leading-[22px]">
          <li>Registar cada contrato de arrendamento por via electrónica, nos 30 dias seguintes à assinatura (art. 55.º, n.º 3, al. a).</li>
          <li>Emitir recibo ou factura electrónica por cada renda paga (art. 55.º, n.º 3, al. b).</li>
          <li>Até ao último dia de Janeiro, declarar as rendas combinadas e recebidas no ano anterior (art. 55.º, n.º 3, al. c).</li>
          <li>Declarar os rendimentos até 15 de Março (art. 51.º).</li>
          <li>O Imposto Predial sobre o imóvel continua a existir, à parte (art. 4.º da Lei n.º 12/26).</li>
        </ul>
        <p className="m-0 text-[15px]">Para não esquecer os prazos, use o <Link href="/irps/preciso-declarar">calendário fiscal com lembretes</Link>.</p>
        <AvisoLegal />
      </section>
      <OutrasFerramentas actual="/irps/rendas" />
    </Moldura>
  );
}
