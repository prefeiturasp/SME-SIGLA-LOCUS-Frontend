import type { Dayjs } from "dayjs";
import type { OpcaoSelecao } from "@/servicos/recursos/unidadesEducacionais/tipos";

export interface CampoDetalheServidor {
  rotulo: string;
  valor: string;
}

export interface SecaoDetalheServidor {
  titulo: string;
  descricao: string;
  campos: CampoDetalheServidor[];
}

export type ChaveColunaServidor =
  | "nome"
  | "rf"
  | "cpf"
  | "cl"
  | "vinculo"
  | "cargoAtual"
  | "funcao"
  | "atividade"
  | "classificacao"
  | "dataConvocacao"
  | "dataEscolha"
  | "dataRetornoAfastamento"
  | "grupoAtividade"
  | "liminar"
  | "localExercicio"
  | "lotacao";

export interface ServidorAtivo {
  id: string;
  nome: string;
  rf: string;
  cpf: string;
  cl: string;
  vinculo: string;
  cargoAtual: string;
  cargoAtualCodigo: string;
  funcao: string;
  atividade: string;
  classificacaoGeral: string;
  classificacaoPcd: string;
  classificacaoNna: string;
  dataConvocacao: string;
  dataEscolha: string;
  dataRetornoAfastamento: string;
  grupoAtividade: string;
  grupoAtividadesCodigo: string;
  liminar: string;
  liminarCodigo: string;
  localExercicio: string;
  lotacao: string;
  dre: string;
  unidadeEducacional: string;
  tipoLaudo: string;
  tipoVaga: string;
  tipoLotacao: string;
  codigoLotacao: string;
  tipoUnidadeLotacao: string;
  codigoExercicio: string;
  dreExercicio: string;
  tipoUnidadeExercicio: string;
  dataNomeacao: string;
  dataUltimaAtualizacao: string;
  motivoUltimaAtualizacao: string;
}

export interface SubcolunaServidor {
  chave: keyof ServidorAtivo;
  titulo: string;
}

export interface DefinicaoColunaServidor {
  chave: ChaveColunaServidor;
  titulo: string;
  fixa?: boolean;
  subcolunas?: SubcolunaServidor[];
}

export type FiltrosServidores = {
  nome?: string;
  rf?: string;
  cpf?: string;
  dre?: string;
  unidadeEducacional?: string;
  cargoAtual?: string;
  tipoLaudo?: string;
  grupoAtividades?: string;
  tipoVaga?: string;
  liminar?: string;
  retornoAfastamento?: Dayjs | null;
};

export type ErrosValidacaoFiltros = Partial<
  Record<keyof FiltrosServidores, string>
>;

export interface UnidadeFiltroServidor extends OpcaoSelecao {
  dre: string;
}

export interface OpcoesFiltrosConsulta {
  dre: OpcaoSelecao[];
  cargoAtual: OpcaoSelecao[];
  unidadeEducacional: UnidadeFiltroServidor[];
}

export interface EstadoServidoresAtivos {
  detalhes: SecaoDetalheServidor[];
  servidores: ServidorAtivo[];
  totalServidores: number;
  buscaRealizada: boolean;
  paginaAtual: number;
  tamanhoPagina: number;
  carregando: boolean;
  carregandoDetalhes: boolean;
  erroListagem?: string;
  errosValidacao: ErrosValidacaoFiltros;
  opcoesDre: { value: string; label: string }[];
  opcoesCargo: { value: string; label: string }[];
  opcoesUnidade: { value: string; label: string; dre: string }[];
  buscarServidores: (filtros: FiltrosServidores) => void;
  limparFiltros: () => void;
  mudarPagina: (pagina: number, tamanhoPagina: number) => void;
  obterServidoresParaExportacao: () => Promise<ServidorAtivo[]>;
  painelDetalhesAberto: boolean;
  abrirPainelDetalhes: (servidor: ServidorAtivo) => void;
  fecharPainelDetalhes: () => void;
}

export interface EstadoColunasServidores {
  colunas: DefinicaoColunaServidor[];
  colunasVisiveis: DefinicaoColunaServidor[];
  selecao: ChaveColunaServidor[];
  limite: number;
  alertaLimite: boolean;
  painelAberto: boolean;
  abrirPainel: () => void;
  fecharPainel: () => void;
  alternarColuna: (chave: ChaveColunaServidor, marcada: boolean) => void;
  salvar: () => void;
}

export interface PainelPersonalizarColunasProps {
  aberto: boolean;
  colunas: DefinicaoColunaServidor[];
  selecao: ChaveColunaServidor[];
  limite: number;
  exibirAlertaLimite: boolean;
  aoAlternar: (chave: ChaveColunaServidor, marcada: boolean) => void;
  aoSalvar: () => void;
  aoFechar: () => void;
}

export interface PainelMaisDetalhesProps {
  aberto: boolean;
  secoes: SecaoDetalheServidor[];
  carregando?: boolean;
  aoFechar: () => void;
}

export interface CardTabelaServidoresProps {
  servidores: ServidorAtivo[];
  total: number;
  paginaAtual?: number;
  tamanhoPagina?: number;
  carregando?: boolean;
  colunasVisiveis: DefinicaoColunaServidor[];
  aoPersonalizarColunas: () => void;
  aoVerDetalhes: (servidor: ServidorAtivo) => void;
  aoMudarPagina?: (pagina: number, tamanhoPagina: number) => void;
  exportando?: boolean;
  aoExportar?: () => void;
}

export interface CardFormFiltrosServidoresProps {
  descricao?: string;
  rotuloCargo?: string;
  opcoesDre?: OpcaoSelecao[];
  opcoesCargo?: OpcaoSelecao[];
  opcoesUnidade?: UnidadeFiltroServidor[];
  errosValidacao?: ErrosValidacaoFiltros;
  aoBuscar?: (filtros: FiltrosServidores) => void;
  aoLimpar?: () => void;
}
