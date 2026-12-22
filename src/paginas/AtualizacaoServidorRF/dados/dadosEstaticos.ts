export interface ServidorCadastro {
  nome: string;
  situacao: string;
  complemento: string;
  registroFuncional: string;
  cpf: string;
  cargoAtual: string;
  codigoCargo: string;
}

export interface RegistroAtualizacao {
  id: string;
  motivo: string;
  data: string;
  portaria?: string;
  documento?: string;
}

export type AbaUnidade = "lotacao" | "exercicio";

export const historicoAtualizacoesEstatico: RegistroAtualizacao[] = [
  {
    id: "a1",
    motivo: "Realocação",
    data: "2026-03-15",
    portaria: "184/2026",
  },
  {
    id: "a2",
    motivo: "Retorno afastamento",
    data: "2026-01-10",
    portaria: "125/2026",
  },
  {
    id: "a3",
    motivo: "Fixação de lotação",
    data: "2025-08-20",
    portaria: "328/2025",
  },
  {
    id: "a4",
    motivo: "Ingresso",
    data: "2021-03-08",
    portaria: "491/2021",
  },
];

function opcoes(rotulos: string[]) {
  return rotulos.map((rotulo) => ({ value: rotulo, label: rotulo }));
}

export const opcoesSituacaoCargoBase = [
  { value: "ATIVO", label: "Ativo" },
  { value: "AFASTADO", label: "Afastado" },
  { value: "EM_EXERCICIO", label: "Em exercício" },
  { value: "ENCERRADO", label: "Encerrado" },
];

export const opcoesAtividade = [
  { value: "REGÊNCIA", label: "Regência" },
  { value: "AFASTADO", label: "Afastado" },
  { value: "CARGO_ALT", label: "Cargo alt" },
  { value: "CIEJA_REGÊNCIA", label: "CIEJA regência" },
  { value: "CMCT", label: "CMCT" },
  { value: "COORD_UAB", label: "Coord UAB" },
  { value: "ENTIDADE", label: "Entidade" },
  { value: "LAUDO_MÉDICO", label: "Laudo médico" },
  { value: "POSL", label: "POSL" },
  { value: "PROJ_EM_EMEBS", label: "Proj em EMEBS" },
  { value: "PAP", label: "PAP" },
];

export const opcoesTipoVaga = [
  { value: "VAGA_DEFINITIVA", label: "Vaga definitiva" },
  { value: "VAGA_PRECÁRIA", label: "Vaga precária" },
  { value: "VAGA_OCUPADA", label: "Vaga ocupada" },
];

export const opcoesTipoLotacao = [
  { value: "DEFINITIVA", label: "Definitiva" },
  { value: "PRECÁRIA", label: "Precária" },
];

export const opcoesTipoLaudo = [
  { value: "TEMPORÁRIO", label: "Temporário" },
  { value: "TRABALHO", label: "Trabalho" },
  { value: "DEFINITIVO", label: "Definitivo" },
  { value: "GRUPO", label: "Grupo" },
];

export const opcoesAtividadeReadaptacao = [
  { value: "DOCENTE", label: "Docente" },
  { value: "APOIO_À_EQUIPE_GESTORA", label: "Apoio à equipe gestora" },
  {
    value: "APOIO_À_SECRETARIA_ESCOLAR_E_FAMÍLIAS",
    label: "Apoio à secretaria escolar e famílias",
  },
];

export const opcoesMotivoAtualizacao = opcoes([
  "Afastamento por cargo eletivo",
  "Afastamento fora da SME",
  "Afastamento sindical",
  "Afastamento Assembleia Legislativa",
  "Afastamento Câmara Municipal",
  "Anulação de posse",
  "Aposentadoria",
  "Aposentadoria com mandado de segurança",
  "Ass. pedag. polo formação",
  "Caráter excepcional designação",
  "CEFAI designação",
  "Cessação readaptação funcional",
  "Cessação caráter excepcional",
  "Cessação classe bilíngue",
  "Cessação afastamento Câmara Municipal",
  "Cessação afastamento sindical",
  "Cessação ass. pedag. polo formação",
  "Cessação CEFAI",
  "Cessação CIEJA",
  "Cessação CMCT",
  "Cessação coordenador de CELP",
  "Cessação coordenador de polo",
  "Cessação entidade",
  "Cessação gestor",
  "Cessação NAAPA",
  "Cessação PAAI",
  "Cessação PAEE",
  "Cessação PAP",
  "Cessação POA",
  "Cessação POED",
  "Cessação POEI",
  "Cessação POSL",
  "Cessação professor de CELP",
  "Cessação projeto em EMEBS",
  "Cessação realocação",
  "Cessação CIEJA S.T.E",
  "CEU regência",
  "CIEJA designação",
  "CIEJA regência",
  "CIEJA S.T.E",
  "Classe bilíngue designação",
  "CMCT designação",
  "Coordenador interno do polo da UAB",
  "Definitivo readaptação funcional",
  "Demissão",
  "Designação coordenador de CELP",
  "Designação professor de CELP",
  "Designação",
  "Designação gestor",
  "Entidade designação",
  "Escolha definitiva",
  "Escolha precária",
  "Exoneração",
  "Exoneração art. 125",
  "Exoneração art. 126",
  "Exoneração cargo alternativo",
  "Exoneração insubsistente",
  "Falecimento",
  "Fechado sem documento",
  "Fixação de lotação",
  "Ingresso",
  "Licença acompanhamento marido",
  "Licença interesse particular",
  "Liminar",
  "NAAPA designação",
  "Nomeação",
  "Nomeação acesso",
  "Nomeação acesso com mandado",
  "Nomeação com mandado",
  "Nomeação insubsistente",
  "Nomeado período fechado",
  "PAAI designação",
  "PAEE designação",
  "POA designação",
  "POED designação",
  "POEI designação",
  "POSL designação",
  "Prorrogação caráter excepcional designação",
  "Prorrogação CIEJA S.T.E",
  "Prorrogação NAAPA designação",
  "Prorrogação PAAI designação",
  "Psicopedagogo designação",
  "RE efetivação",
  "Readmissão",
  "Realocação",
  "Reassunção",
  "Regência em EMEBS designação",
  "Remanejamento COARP",
  "Remoção por permuta",
  "Retorno afastamento",
  "Temporário readaptação funcional",
  "Torna insubsistente",
  "Torna insubsistente sem efeito",
  "Trabalho readaptação funcional",
]);

export const textoAjudaEncerramento =
  "Informe esta data somente quando o cargo base deixar de estar ativo no sistema.";

export const textoAvisoVacancia =
  "Ao informar a data, esta pessoa aparecerá somente em Vacância.";
