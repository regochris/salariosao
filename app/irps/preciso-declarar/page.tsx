import type { Metadata } from "next";
import { Questionario } from "./Questionario";
import { AvisoLegal, CabecalhoIrps, Moldura, OutrasFerramentas } from "@/components/irps/Pecas";

export const metadata: Metadata = {
  title: "Preciso de entregar a declaração do IRPS? Prazos de 2028",
  description: "Descubra em 1 minuto se tem de entregar a declaração anual do IRPS, os prazos (10 e 15 de Março) e receba lembretes.",
  alternates: { canonical: "/irps/preciso-declarar" },
};

export default function PrecisoDeclarar() {
  return (
    <Moldura>
      <CabecalhoIrps
        titulo="Preciso de"
        italico="declarar?"
        intro="A primeira declaração do IRPS, sobre os rendimentos de 2027, entrega-se até 15 de Março de 2028. Responda e veja os seus prazos."
      />
      <Questionario />
      <AvisoLegal />
      <OutrasFerramentas actual="/irps/preciso-declarar" />
    </Moldura>
  );
}
