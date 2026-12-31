import type { Metadata } from "next";
import { SimuladorIndependente } from "./Simulador";
import { AvisoLegal, CabecalhoIrps, Moldura, OutrasFerramentas } from "@/components/irps/Pecas";
import { PartilharFerramenta } from "@/components/irps/Partilhar";
import { h2 } from "@/lib/ui";

export const metadata: Metadata = {
  title: "IRPS para trabalhadores por conta própria e criadores de conteúdo",
  description:
    "Quanto paga de IRPS quem presta serviços, vende produtos ou ganha dinheiro nas redes sociais em Angola. Retenção de 6,5%, regime sem contabilidade e prazos.",
  alternates: { canonical: "/irps/independentes" },
};

export default function Independentes() {
  return (
    <Moldura>
      <CabecalhoIrps
        titulo="Trabalha por"
        italico="conta própria?"
        intro="Prestadores de serviços, vendedores, freelancers e criadores de conteúdo. Veja quanto paga de IRPS e quanto deve guardar por mês."
      />
      <SimuladorIndependente />
      <section className="flex flex-col gap-3">
        <h2 className={h2}>Regras para quem não tem contabilidade organizada</h2>
        <ul className="m-0 flex flex-col gap-1.5 pl-5 text-[15px] leading-[22px]">
          <li>Aplica-se a quem facturou até 25 milhões Kz no ano anterior (art. 27.º).</li>
          <li>Serviços pagos por entidades com contabilidade: retêm 6,5%, e esse imposto é definitivo para quem não tem contabilidade (art. 38.º, n.º 6 e 7).</li>
          <li>Os restantes serviços contam por inteiro; as vendas de bens contam 30% da facturação (art. 27.º, n.º 2).</li>
          <li>Esse rendimento paga pela Tabela Geral anual: isento até 1 800 000 Kz, depois 16% a 30% (Anexo I).</li>
          <li>Rendimentos de plataformas digitais, comércio electrónico e redes sociais estão expressamente incluídos (art. 9.º, n.º 1, al. f).</li>
          <li>Declaração até 15 de Março do ano seguinte; pagamento até ao fim de Março ou em 6 prestações sem juros (art. 51.º e 57.º).</li>
          <li>Em 2027, cada tipo de rendimento é tributado em separado (art. 3.º, n.º 6, da Lei n.º 12/26).</li>
        </ul>
        <AvisoLegal />
      </section>
      <section className="flex flex-col gap-3">
        <h2 className={h2}>Conhece alguém que trabalha por conta própria?</h2>
        <PartilharFerramenta texto="Trabalhas por conta própria ou nas redes sociais? Vê quanto vais pagar de IRPS em 2027:" caminho="/irps/independentes" />
      </section>
      <OutrasFerramentas actual="/irps/independentes" />
    </Moldura>
  );
}
