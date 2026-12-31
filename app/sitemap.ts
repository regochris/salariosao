import type { MetadataRoute } from "next";
import { listaCargos } from "@/lib/consultas";
import { SALARIOS_PAGINAS } from "@/lib/impostos";

export const revalidate = 3600;

// Endereço público do site. Defina NEXT_PUBLIC_SITE_URL quando houver domínio próprio.
const SITE = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://salariosao-86ff.vercel.app").replace(/\/$/, "");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const fixas = ["", "/salarios", "/funcao-publica", "/comparar", "/metodologia", "/partilhar"];
  const irps = ["/irps", "/irps/calculadora", "/irps/varios-empregos", "/irps/natal-ferias", "/irps/independentes", "/irps/rendas", "/irps/preciso-declarar", "/irps/verificar-recibo", "/irps/salario"];
  let cargos: string[] = [];
  try {
    cargos = (await listaCargos()).map((c) => `/salarios/${c.slug}`);
  } catch {
    // Sem base de dados (ex.: em pausa): o mapa sai sem as páginas de cargo.
  }
  return [
    ...fixas.map((p) => ({ url: `${SITE}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.7 })),
    ...irps.map((p) => ({ url: `${SITE}${p}`, changeFrequency: "monthly" as const, priority: 0.9 })),
    ...SALARIOS_PAGINAS.map((v) => ({ url: `${SITE}/irps/salario/${v}`, changeFrequency: "yearly" as const, priority: 0.6 })),
    ...cargos.map((p) => ({ url: `${SITE}${p}`, changeFrequency: "weekly" as const, priority: 0.6 })),
  ];
}
