"use client";

import Link from "next/link";
import { Logo } from "@/components/Logo";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { SearchIcon } from "./Icons";

const links = [
  { href: "/salarios", label: "Salários" },
  { href: "/funcao-publica", label: "Função pública" },
  { href: "/comparar", label: "Comparar" },
  { href: "/irps", label: "IRPS" },
];

export function Header() {
  const path = usePathname();
  const [comSessao, setComSessao] = useState(false);
  useEffect(() => {
    const supabase = supabaseBrowser();
    supabase.auth.getUser().then(({ data }) => setComSessao(Boolean(data.user)));
    const { data } = supabase.auth.onAuthStateChange((_e, sessao) => setComSessao(Boolean(sessao)));
    return () => data.subscription.unsubscribe();
  }, []);
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-bg/90 backdrop-blur-xl backdrop-saturate-150">
      <div className="mx-auto grid min-h-16 max-w-[1200px] grid-cols-[1fr_auto_1fr] items-center gap-4 px-4 md:px-8">
        <Link href="/" aria-label="Wiva, página inicial" className="plain justify-self-start text-ink">
          <Logo tamanho={32} />
        </Link>

        <nav aria-label="Principal" className="hidden h-16 items-stretch gap-7 md:flex">
          {links.map((l) => {
            const activo = path.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={activo ? "page" : undefined}
                className={`plain -mb-px flex items-center border-b-2 text-[15px] transition-colors ${activo ? "border-ink font-medium text-ink hover:text-ink" : "border-transparent text-muted hover:border-line hover:text-ink"}`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="col-start-3 flex items-center gap-2 justify-self-end">
          <Link href="/salarios" aria-label="Pesquisar salários" className="plain flex size-11 items-center justify-center rounded-[2px] text-ink transition-colors hover:bg-surface">
            <SearchIcon size={18} />
          </Link>
          <Link href={comSessao ? "/conta" : "/entrar"} className="plain hidden h-10 items-center px-3 text-[15px] text-ink hover:text-primary md:flex">
            {comSessao ? "A minha conta" : "Entrar"}
          </Link>
          <Link href="/partilhar" className="btn hidden h-10 items-center gap-1.5 rounded-pill bg-ink px-4 text-[15px] font-medium text-bg hover:bg-ink/85 hover:text-bg sm:inline-flex">
            Partilhar salário
            <svg aria-hidden width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7M8 7h9v9" /></svg>
          </Link>
        </div>
      </div>
    </header>
  );
}
