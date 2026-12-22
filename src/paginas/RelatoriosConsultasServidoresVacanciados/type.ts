import type { SecaoDetalheServidor } from "@/paginas/RelatoriosConsultasServidoresAtivos/type";

export interface PainelMaisDetalhesProps {
  aberto: boolean;
  secoes: SecaoDetalheServidor[];
  carregando?: boolean;
  aoFechar: () => void;
}
