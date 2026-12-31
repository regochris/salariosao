import type { Metadata } from "next";
import Link from "next/link";
import { Verificador } from "./Verificador";
import { AvisoLegal, CabecalhoIrps, Moldura, OutrasFerramentas } from "@/components/irps/Pecas";
import { supabaseServer, utilizadorAtual } from "@/lib/supabase/server";
import { pillPrimary, pillQuiet } from "@/lib/ui";

export const metadata: Metadata = {
  title: "Verificar o recibo de vencimento com o IRPS",
  description: "Confirme se o seu recibo de vencimento retém o IRPS certo em 2027 e saiba o que pedir aos recursos humanos se estiverem a reter a mais.",
  alternates: { canonical: "/irps/verificar-recibo" },
};
export const dynamic = "force-dynamic";

const ESTA_PAGINA = "/irps/verificar-recibo";

function Bloqueio({ titulo, texto, children }: { titulo: string; texto: string; children: React.ReactNode }) {
  return (
    <section className="grid grid-cols-1 gap-6 rounded-tile bg-surface p-6 md:grid-cols-[1.2fr_1fr] md:p-10">
      <div className="flex flex-col gap-3">
        <h2 className="m-0 text-[28px] leading-8 font-bold tracking-[-0.5px]">{titulo}</h2>
        <p className="m-0 text-[17px] leading-[25px] text-muted">{texto}</p>
        <div className="mt-2 flex flex-wrap gap-2">{children}</div>
      </div>
      <ul className="m-0 flex flex-col gap-2 self-center pl-5 text-[15px] leading-[22px]">
        <li>Compara o IRPS e o INSS do recibo com a lei.</li>
        <li>Detecta a tabela antiga do IRT, subsídios mal tributados e o subsídio de Natal pela tabela.</li>
        <li>Diz quanto perde por mês e por ano.</li>
        <li>Prepara a mensagem para os recursos humanos.</li>
      </ul>
    </section>
  );
}

export default async function VerificarRecibo() {
  const u = await utilizadorAtual();
  let partilhou = false;
  let baseInicial: number | undefined;
  if (u) {
    const supabase = await supabaseServer();
    const { data } = await supabase
      .from("partilhas")
      .select("salario_base, moeda")
      .eq("autor_id", u.id)
      .order("criado_em", { ascending: false })
      .limit(1);
    partilhou = (data?.length ?? 0) > 0;
    const p = data?.[0];
    if (p && (p.moeda == null || p.moeda === "AOA" || p.moeda === "Kz")) baseInicial = Number(p.salario_base) || undefined;
  }

  return (
    <Moldura>
      <CabecalhoIrps
        titulo="O seu recibo"
        italico="está certo?"
        intro="Em Janeiro muitas empresas processam o IRPS pela primeira vez. Copie os valores do recibo e saiba se lhe estão a reter a mais."
      />

      {!u ? (
        <Bloqueio titulo="Gratuito para quem partilha o salário." texto="Crie uma conta e partilhe o seu salário de forma anónima. Ajuda outras pessoas a negociar e desbloqueia a verificação do recibo.">
          <Link href={`/registo?seguinte=${ESTA_PAGINA}`} className={pillPrimary}>Criar conta</Link>
          <Link href={`/entrar?seguinte=${ESTA_PAGINA}`} className={pillQuiet}>Já tenho conta</Link>
        </Bloqueio>
      ) : !u.confirmado ? (
        <Bloqueio titulo="Confirme o seu email." texto={`Enviámos um link para ${u.email}. Depois de confirmar, partilhe o salário e volte aqui.`}>
          <Link href="/conta" className={pillQuiet}>A minha conta</Link>
        </Bloqueio>
      ) : !partilhou && u.tipo !== "estudante" ? (
        <Bloqueio titulo="Falta um passo: partilhar o salário." texto="Leva cerca de 3 minutos e é anónimo: nunca mostramos respostas individuais. Depois volta aqui automaticamente.">
          <Link href={`/partilhar?seguinte=${ESTA_PAGINA}`} className={pillPrimary}>Partilhar o meu salário</Link>
        </Bloqueio>
      ) : u.tipo === "estudante" && !partilhou ? (
        <Bloqueio titulo="Disponível para quem trabalha." texto="A verificação do recibo é para quem recebe salário e o partilha de forma anónima.">
          <Link href="/irps/calculadora" className={pillQuiet}>Calcular o salário líquido</Link>
        </Bloqueio>
      ) : (
        <Verificador baseInicial={baseInicial} />
      )}

      <AvisoLegal />
      <OutrasFerramentas actual={ESTA_PAGINA} />
    </Moldura>
  );
}
