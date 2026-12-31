import { TABELA_IRPS_ANUAL, TABELA_IRPS_MENSAL, type Escalao } from "@/lib/impostos";
import { formatKz } from "@/lib/format";

function Tabela({ linhas, legenda }: { linhas: Escalao[]; legenda: string }) {
  return (
    <div className="overflow-x-auto rounded-tile bg-surface">
      <table className="num w-full min-w-[520px] border-collapse text-[15px]">
        <caption className="px-5 pt-4 text-left text-[13px] text-muted">{legenda}</caption>
        <thead>
          <tr className="text-left text-[13px] text-muted">
            <th scope="col" className="border-b border-line px-5 py-3 font-medium">Escalão</th>
            <th scope="col" className="border-b border-line px-5 py-3 font-medium">Rendimento</th>
            <th scope="col" className="border-b border-line px-5 py-3 text-right font-medium">Parcela fixa</th>
            <th scope="col" className="border-b border-line px-5 py-3 text-right font-medium">Taxa sobre o excesso</th>
          </tr>
        </thead>
        <tbody>
          {linhas.map((e, i) => {
            const de = i === 0 ? 0 : linhas[i - 1].ate!;
            return (
              <tr key={i}>
                <th scope="row" className="border-b border-line px-5 py-3 text-left font-semibold">{i + 1}.º</th>
                <td className="border-b border-line px-5 py-3">{e.ate == null ? `Acima de ${formatKz(de)}` : i === 0 ? `Até ${formatKz(e.ate)}` : `${formatKz(de)} a ${formatKz(e.ate)}`}</td>
                <td className="border-b border-line px-5 py-3 text-right">{e.taxa === 0 ? "—" : formatKz(e.parcelaFixa)}</td>
                <td className="border-b border-line px-5 py-3 text-right">{e.taxa === 0 ? "Isento" : `${(e.taxa * 100).toLocaleString("pt-AO")}% acima de ${formatKz(e.excessoDe)}`}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function TabelaRetencao() {
  return <Tabela linhas={TABELA_IRPS_MENSAL} legenda="Anexo II da Lei n.º 12/26 — retenção mensal sobre o rendimento do trabalho dependente (salário depois do INSS e dos subsídios que não pagam imposto)." />;
}

export function TabelaGeral() {
  return <Tabela linhas={TABELA_IRPS_ANUAL} legenda="Anexo I da Lei n.º 12/26 — Tabela Geral, aplicada ao rendimento colectável anual." />;
}
