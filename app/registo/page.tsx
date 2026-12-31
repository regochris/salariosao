import type { Metadata } from "next";
import { Registo } from "./Registo";

export const metadata: Metadata = { title: "Criar conta" };

export default async function RegistoPage({ searchParams }: { searchParams: Promise<{ perfil?: string; seguinte?: string }> }) {
  const { perfil, seguinte } = await searchParams;
  const destino = seguinte && seguinte.startsWith("/") && !seguinte.startsWith("//") ? seguinte : undefined;
  return (
    <div className="mx-auto max-w-[480px] px-5 pt-10 pb-16">
      <Registo inicial={perfil === "estudante" ? "estudante" : "trabalhador"} seguinte={destino} />
    </div>
  );
}
