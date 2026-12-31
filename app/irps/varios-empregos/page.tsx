import type { Metadata } from "next";
import Link from "next/link";
import { SimuladorVariosEmpregos } from "./Simulador";
import { AvisoLegal, CabecalhoIrps, Moldura, OutrasFerramentas } from "@/components/irps/Pecas";
import { PartilharFerramenta } from "@/components/irps/Partilhar";
import { h2 } from "@/lib/ui";

export const metadata: Metadata = {
  title: "IRPS com dois empregos: quanto vai pagar na declaração",
  description:
    "Trabalha em dois sítios, por exemplo na função pública e numa escola ou clínica privada? Veja quanto IRPS pode ter de pagar a mais na declaração de Março.",
  alternates: { canonical: "/irps/varios-empregos" },
};

export default function VariosEmpregos() {
  return (
    <Moldura>
      <CabecalhoIrps
        titulo="Tem dois"
        italico="empregos?"
        intro="Cada empregador retém o IRPS como se fosse o único salário. Na declaração anual os salários somam-se e pode haver uma diferença a pagar. Saiba quanto, antes de Março."
      />
      <SimuladorVariosEmpregos />
      <section className="flex flex-col gap-3">
        <h2 className={h2}>O que diz a lei</h2>
        <ul className="m-0 flex flex-col gap-1.5 pl-5 text-[15px] leading-[22px]">
          <li>Quem recebe salário de mais de uma entidade patronal tem de entregar a declaração anual (art. 52.º, n.º 3).</li>
          <li>Inclui quem mudou de emprego durante o ano.</li>
          <li>A declaração entrega-se até 15 de Março do ano seguinte (art. 51.º); o imposto paga-se até ao fim de Março ou em 6 prestações sem juros (art. 57.º).</li>
          <li>Na declaração aplica-se a Tabela Geral anual (Anexo I), que tem os mesmos escalões da tabela mensal multiplicados por 12.</li>
        </ul>
        <p className="m-0 text-[15px]">Tem também rendimentos por conta própria ou rendas? Calcule-os à parte em <Link href="/irps/independentes">conta própria</Link> e <Link href="/irps/rendas">rendas</Link>: em 2027 cada tipo de rendimento é tributado em separado.</p>
        <AvisoLegal />
      </section>
      <section className="flex flex-col gap-3">
        <h2 className={h2}>Conhece alguém com dois empregos?</h2>
        <PartilharFerramenta texto="Tens dois empregos? Vê quanto IRPS podes ter de pagar a mais na declaração de Março:" caminho="/irps/varios-empregos" />
      </section>
      <OutrasFerramentas actual="/irps/varios-empregos" />
    </Moldura>
  );
}
