"use client";

import { useState } from "react";
import { pillQuiet } from "@/lib/ui";

// Partilha a ferramenta, nunca os valores de quem a usou.
export function PartilharFerramenta({ texto = "Já viste quanto passas a receber com o novo IRPS? Calcula aqui, é grátis:", caminho = "/irps" }: { texto?: string; caminho?: string }) {
  const [copiado, setCopiado] = useState(false);
  const partilhar = async () => {
    const url = `${window.location.origin}${caminho}`;
    if (navigator.share) {
      try { await navigator.share({ title: "Wiva · IRPS 2027", text: texto, url }); return; } catch { /* cancelado */ }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(`${texto} ${url}`)}`, "_blank", "noopener");
  };
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${caminho}`);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch { /* sem permissão */ }
  };
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={partilhar} className={pillQuiet}>Enviar a um amigo</button>
        <button type="button" onClick={copiar} className={pillQuiet}>{copiado ? "Link copiado" : "Copiar link"}</button>
      </div>
      <span className="text-[13px] text-muted">Partilhamos só o link da ferramenta. Os seus valores ficam consigo.</span>
      <span aria-live="polite" className="sr-only">{copiado ? "Link copiado" : ""}</span>
    </div>
  );
}
