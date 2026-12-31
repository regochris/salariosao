"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const itens = [
  { href: "/irps/calculadora", nome: "Salário líquido" },
  { href: "/irps/natal-ferias", nome: "Natal e férias" },
  { href: "/irps/independentes", nome: "Conta própria" },
  { href: "/irps/rendas", nome: "Rendas" },
  { href: "/irps/preciso-declarar", nome: "Preciso declarar?" },
  { href: "/irps/verificar-recibo", nome: "Verificar recibo" },
];

// Atalhos entre as ferramentas do IRPS (desliza na horizontal no telemóvel).
export function NavIrps() {
  const caminho = usePathname();
  // Na página de entrada do IRPS as ferramentas já aparecem em destaque.
  if (caminho === "/irps") return null;
  return (
    <nav aria-label="Ferramentas do IRPS" className="border-b border-line">
      <div className="mx-auto flex max-w-[1024px] gap-1.5 overflow-x-auto px-5 py-2.5 md:px-8">
        {itens.map((i) => {
          const activo = i.href === "/irps/calculadora" ? caminho.startsWith("/irps/calculadora") || caminho.startsWith("/irps/salario") : caminho.startsWith(i.href);
          return (
            <Link
              key={i.href}
              href={i.href}
              aria-current={activo ? "page" : undefined}
              className={`plain flex h-9 shrink-0 items-center rounded-pill px-3.5 text-[15px] whitespace-nowrap text-ink transition-colors ${activo ? "bg-ink font-medium text-bg hover:text-bg" : "bg-surface hover:bg-surface-2"}`}
            >
              {i.nome}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
