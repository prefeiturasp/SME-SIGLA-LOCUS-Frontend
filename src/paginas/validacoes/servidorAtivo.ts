import dayjs, { type Dayjs } from "dayjs";
import { z } from "zod";
import {
  opcoesAtividade,
  opcoesAtividadeReadaptacao,
  opcoesSituacaoCargoBase,
  opcoesTipoLaudo,
  opcoesTipoLotacao,
  opcoesTipoVaga,
} from "@/paginas/AtualizacaoServidorRF/dados/dadosEstaticos";
import { MENSAGENS_VALIDACAO } from "./registrarUnidadeEducacional";

const MENSAGEM_VALOR_INVALIDO = "Valor inválido";

function escolhaPermitida(opcoes: { value: string }[], obrigatorio: boolean) {
  const permitidos = new Set(opcoes.map((opcao) => opcao.value));

  return z.string().superRefine((valor, contexto) => {
    if (!valor) {
      if (obrigatorio) {
        contexto.addIssue({
          code: z.ZodIssueCode.custom,
          message: MENSAGENS_VALIDACAO.campoObrigatorio,
        });
      }
      return;
    }

    if (!permitidos.has(valor)) {
      contexto.addIssue({
        code: z.ZodIssueCode.custom,
        message: MENSAGEM_VALOR_INVALIDO,
      });
    }
  });
}

const dataOpcional = z.custom<Dayjs | null>(
  (valor) =>
    valor === null ||
    valor === undefined ||
    (dayjs.isDayjs(valor) && valor.isValid()),
  { message: "Informe uma data válida" },
);

const unidadeSchema = z.object({
  codigoEol: z.string(),
  tipo: z.string(),
  dre: z.string(),
  nomeUnidade: z.string(),
});

export const formServidorAtivoSchema = z.object({
  servidor: z.object({
    nome: z.string(),
    situacao: z.string(),
    complemento: z.string(),
    registroFuncional: z.string(),
    cpf: z.string(),
    cargoAtual: z.string(),
    codigoCargo: z.string(),
  }),
  registroFuncional: z.string(),
  cl: z.string(),
  vinculo: z.string(),
  cpf: z.string(),
  cargoAtual: z.string(),
  codigoCargo: z.string(),
  situacaoCargoBase: escolhaPermitida(opcoesSituacaoCargoBase, true),
  atividade: escolhaPermitida(opcoesAtividade, true),
  tipoVaga: escolhaPermitida(opcoesTipoVaga, true),
  dataRetorno: dataOpcional,
  realocado: z.boolean(),
  abaUnidade: z.enum(["lotacao", "exercicio"]),
  lotacao: unidadeSchema,
  exercicio: unidadeSchema,
  tipoLotacao: escolhaPermitida(opcoesTipoLotacao, true),
  classificacaoGeral: z.string(),
  classificacaoNna: z.string(),
  classificacaoPcd: z.string(),
  dataConvocacao: dataOpcional,
  dataEscolha: dataOpcional,
  dataNomeacao: dataOpcional,
  liminar: z.boolean(),
  remocao: z.boolean(),
  tipoLaudo: escolhaPermitida(opcoesTipoLaudo, false),
  atividadeReadaptacao: escolhaPermitida(opcoesAtividadeReadaptacao, false),
  dataEncerramentoVinculo: dataOpcional,
});

export const CAMPOS_API_PARA_FORM = {
  situacao_funcional: "situacaoCargoBase",
  atividade: "atividade",
  tipo_vaga_ocupada: "tipoVaga",
  data_retorno_afastamento: "dataRetorno",
  realocado: "realocado",
  tipo_lotacao: "tipoLotacao",
  liminar: "liminar",
  remocao: "remocao",
  readaptacao_tipo_laudo: "tipoLaudo",
  readaptacao_atividade: "atividadeReadaptacao",
  data_convocacao: "dataConvocacao",
  data_escolha: "dataEscolha",
  data_nomeacao: "dataNomeacao",
  data_encerramento_vinculo: "dataEncerramentoVinculo",
} as const;
