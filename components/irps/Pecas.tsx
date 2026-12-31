import Link from "next/link";
import { formatKz } from "@/lib/format";
import { pillPrimary, pillQuiet } from "@/lib/ui";

// Peças partilhadas pelas páginas do IRPS (servidor ou cliente).

export function CabecalhoIrps({ etiqueta = "IRPS 2027", titulo, italico, intro }: { etiqueta?: string; titulo: string; italico?: string; intro?: string }) {
  return (
    <header className="flex flex-col gap-2">
      <p className="m-0 text-[15px] font-semibold text-primary">{etiqueta}</p>
      <h1 className="m-0 font-serif text-[44px] leading-[0.98] font-normal tracking-[-0.5px] md:text-[68px]">
        {titulo}
        {italico && <><br /><i>{italico}</i></>}
      </h1>
      {intro && <p className="m-0 max-w-[60ch] text-[19px] leading-[28px] text-muted md:text-[21px] md:leading-[30px]">{intro}</p>}
    </header>
  );
}

export function Linha({ nome, valor, nota, forte, negativo }: { nome: string; valor: number | null | undefined; nota?: string; forte?: boolean; negativo?: boolean }) {
  return (
    <div className={`num flex items-baseline justify-between gap-4 border-b border-line py-2.5 last:border-b-0 ${forte ? "font-semibold" : ""}`}>
      <span>
        {nome}
        {nota && <span className="ml-1.5 text-sm font-normal text-muted">{nota}</span>}
      </span>
      <span className="shrink-0">{negativo && valor ? "− " : ""}{formatKz(valor)}</span>
    </div>
  );
}

export function Privado() {
  return (
    <p className="m-0 flex items-center gap-2 text-[13px] leading-[18px] text-muted">
      <svg aria-hidden width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
      O cálculo é feito no seu aparelho. Não guardamos nenhum valor.
    </p>
  );
}

export function AvisoLegal() {
  return (
    <p className="m-0 text-[13px] leading-[18px] text-muted">
      Simulação informativa com base na Lei n.º 12/26, de 29 de Dezembro (Código do IRPS). Não substitui o aconselhamento de um
      contabilista nem as orientações da Administração Geral Tributária (AGT).
    </p>
  );
}

// Convite que leva ao funil da Wiva: verificar o recibo (exige conta e partilha) e comparar com o mercado.
export function ConviteRecibo({ partilharHref = "/partilhar?seguinte=/irps/verificar-recibo" }: { partilharHref?: string }) {
  return (
    <section className="flex flex-col gap-3 rounded-tile bg-primary-soft p-6 md:p-7">
      <h2 className="m-0 text-[22px] leading-7 font-bold">O seu recibo está a reter o valor certo?</h2>
      <p className="m-0 max-w-[60ch] text-[15px] leading-[22px] text-muted">
        Em Janeiro muitas empresas processam o IRPS pela primeira vez. Compare o seu recibo com a lei e saiba se lhe estão a
        reter a mais, quanto, e o que pedir aos recursos humanos. Grátis para quem partilha o salário de forma anónima.
      </p>
      <div className="mt-1 flex flex-wrap gap-2">
        <Link href="/irps/verificar-recibo" className={pillPrimary}>Verificar o meu recibo</Link>
        <Link href={partilharHref} className={pillQuiet}>Partilhar o meu salário</Link>
      </div>
    </section>
  );
}

const ferramentas = [
  { href: "/irps/calculadora", nome: "Salário líquido", texto: "Quanto recebe em 2027 e a diferença para 2026." },
  { href: "/irps/varios-empregos", nome: "Dois empregos ou mais", texto: "O acerto do IRPS na declaração de Março." },
  { href: "/irps/natal-ferias", nome: "Subsídio de Natal e férias", texto: "A nova taxa fixa de 10%." },
  { href: "/irps/independentes", nome: "Trabalho por conta própria", texto: "Prestadores de serviços, vendedores e criadores de conteúdo." },
  { href: "/irps/rendas", nome: "Rendas de casa", texto: "Para quem arrenda um imóvel." },
  { href: "/irps/preciso-declarar", nome: "Preciso de declarar?", texto: "Questionário, prazos e lembretes." },
  { href: "/irps/verificar-recibo", nome: "Verificar o recibo", texto: "Saiba se lhe retêm a mais." },
];

export function OutrasFerramentas({ actual }: { actual: string }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="m-0 text-[22px] leading-7 font-bold">Mais ferramentas do IRPS</h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {ferramentas.filter((f) => f.href !== actual).map((f) => (
          <Link key={f.href} href={f.href} className="card flex flex-col gap-1 rounded-tile bg-surface p-5 text-ink">
            <strong className="font-semibold">{f.nome} ›</strong>
            <span className="text-[15px] leading-[22px] text-muted">{f.texto}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function Moldura({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto flex max-w-[1024px] flex-col gap-10 px-5 pt-8 pb-20 md:gap-14 md:px-8 md:pt-14">{children}</div>;
}
