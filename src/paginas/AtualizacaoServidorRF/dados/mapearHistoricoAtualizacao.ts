import type { HistoricoAtualizacao } from "@/servicos/recursos/servidores";
import type { RegistroAtualizacao } from "./dadosEstaticos";

export function mapearHistoricoAtualizacao(
  item: HistoricoAtualizacao,
): RegistroAtualizacao {
  return {
    id: item.uuid,
    motivo: item.motivo,
    data: item.data_documento,
    documento: item.documento || undefined,
  };
}
