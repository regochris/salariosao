import type { Metadata } from "next";
import { supabaseServer } from "@/lib/supabase/server";
import { dataCurta } from "@/lib/admin";
import { Bloco, Cabecalho, Selo } from "../ui";

export const metadata: Metadata = { title: "Lembretes IRPS" };

const nomesPerfil: Record<string, string> = {
  salario1: "Um empregador", salario2: "Vários empregadores", conta_propria: "Conta própria", rendas: "Rendas",
  capitais: "Juros e dividendos", venda: "Venda de bens", isento: "Isento",
};

export default async function Lembretes() {
  const supabase = await supabaseServer();
  const { data, count } = await supabase
    .from("lembretes")
    .select("id, contacto, canal, perfis, origem, cancelado, criado_em", { count: "exact" })
    .order("criado_em", { ascending: false })
    .limit(500);
  const lista = data ?? [];
  const emails = lista.filter((l) => l.canal === "email" && !l.cancelado).length;
  const whatsapp = lista.filter((l) => l.canal === "whatsapp" && !l.cancelado).length;

  return (
    <>
      <Cabecalho titulo="Lembretes IRPS" sub="Contactos que pediram aviso dos prazos fiscais. Use-os só para esse fim, como prometido no formulário." />
      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[["Inscritos", count ?? 0], ["Email", emails], ["WhatsApp", whatsapp]].map(([n, v]) => (
          <div key={n} className="rounded-tile bg-surface p-5"><span className="text-sm text-muted">{n}</span><p className="num m-0 mt-1 text-[26px] font-semibold">{v}</p></div>
        ))}
      </div>
      <Bloco titulo="Últimas inscrições">
        {lista.length === 0 ? (
          <p className="m-0 text-muted">Ainda não há inscrições.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-[15px]">
              <thead>
                <tr className="text-left text-[13px] text-muted">
                  <th scope="col" className="border-b border-line py-2 font-medium">Contacto</th>
                  <th scope="col" className="border-b border-line py-2 font-medium">Canal</th>
                  <th scope="col" className="border-b border-line py-2 font-medium">Rendimentos</th>
                  <th scope="col" className="border-b border-line py-2 font-medium">Data</th>
                </tr>
              </thead>
              <tbody>
                {lista.map((l) => (
                  <tr key={l.id} className={l.cancelado ? "opacity-50" : ""}>
                    <td className="border-b border-line py-2">{l.contacto}</td>
                    <td className="border-b border-line py-2"><Selo texto={l.canal === "email" ? "Email" : "WhatsApp"} cor="bg-primary-soft text-primary" /></td>
                    <td className="border-b border-line py-2 text-sm text-muted">{(l.perfis as string[]).map((p) => nomesPerfil[p] ?? p).join(", ") || "—"}</td>
                    <td className="border-b border-line py-2 text-sm text-muted">{dataCurta(l.criado_em)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Bloco>
    </>
  );
}
