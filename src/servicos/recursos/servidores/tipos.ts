import { z } from "zod";
import { opcaoSelecaoSchema } from "../unidadesEducacionais/tipos";

export const servidorResumoSchema = z.object({
  rf: z.string(),
  nome: z.string(),
  cpf: z.string(),
});
export type ServidorResumo = z.infer<typeof servidorResumoSchema>;

export const listaServidoresSchema = z.array(servidorResumoSchema);

const textoOpcional = z
  .union([z.string(), z.null(), z.undefined()])
  .transform((valor) => valor ?? "");

/** Backend envia PositiveIntegerField (número ou null); o formulário usa string. */
const classificacaoOpcional = z
  .union([z.string(), z.number(), z.null(), z.undefined()])
  .transform((valor) =>
    valor === null || valor === undefined ? "" : String(valor),
  );

const dataOpcional = z
  .union([z.string(), z.null(), z.undefined()])
  .transform((valor) => valor ?? null);

export const servidorAtivoSchema = z.object({
  uuid: z.string().optional(),
  nome: z.string(),
  registro_funcional: z.string(),
  cpf: z.string(),
  cl: textoOpcional,
  vinculo: textoOpcional,
  cargo_atual: textoOpcional,
  codigo_cargo: textoOpcional,
  situacao_funcional: textoOpcional,
  atividade: textoOpcional,
  data_retorno_afastamento: dataOpcional,
  tipo_vaga_ocupada: textoOpcional,
  realocado: z.boolean().optional().default(false),
  lotacao_codigo_eol: textoOpcional,
  lotacao_tipo_ue: textoOpcional,
  lotacao_dre: textoOpcional,
  lotacao_nome_ue: textoOpcional,
  tipo_lotacao: textoOpcional,
  exercicio_codigo_eol: textoOpcional,
  exercicio_tipo_ue: textoOpcional,
  exercicio_dre: textoOpcional,
  exercicio_nome_ue: textoOpcional,
  readaptacao_tipo_laudo: textoOpcional,
  readaptacao_atividade: textoOpcional,
  classificacao_geral: classificacaoOpcional,
  classificacao_nna: classificacaoOpcional,
  classificacao_pcd: classificacaoOpcional,
  data_convocacao: dataOpcional,
  data_escolha: dataOpcional,
  data_nomeacao: dataOpcional,
  data_encerramento_vinculo: dataOpcional,
  liminar: z.boolean().optional().default(false),
  remocao: z.boolean().optional().default(false),
  criado_em: z.string().optional(),
  atualizado_em: z.string().optional(),
});
export type ServidorAtivo = z.infer<typeof servidorAtivoSchema>;

const listaOpcoesSchema = z.array(opcaoSelecaoSchema);

export const opcoesServidorSchema = z.object({
  situacao_funcional: listaOpcoesSchema,
  atividade: listaOpcoesSchema,
  tipo_vaga_ocupada: listaOpcoesSchema,
  tipo_lotacao: listaOpcoesSchema,
  readaptacao_tipo_laudo: listaOpcoesSchema,
  readaptacao_atividade: listaOpcoesSchema,
});
export type OpcoesServidor = z.infer<typeof opcoesServidorSchema>;

const linksPaginacaoSchema = z
  .object({
    next: z.string().nullable().optional(),
    previous: z.string().nullable().optional(),
  })
  .optional();

export const listaPaginadaServidoresSchema = z.object({
  count: z.number().optional(),
  next: z.string().nullable().optional(),
  previous: z.string().nullable().optional(),
  links: linksPaginacaoSchema,
  results: z.array(
    z.object({
      registro_funcional: z.string(),
      nome: z.string(),
      cpf: z.string(),
    }),
  ),
});

export const listaPaginadaRelatorioSchema = z.object({
  count: z.number().optional(),
  next: z.string().nullable().optional(),
  previous: z.string().nullable().optional(),
  links: linksPaginacaoSchema,
  results: z.array(servidorAtivoSchema),
});

export interface ConsultaServidores {
  status: "ATIVO" | "VACANCIADO";
  nome?: string;
  registro_funcional?: string;
  cpf?: string;
  lotacao_dre?: string;
  lotacao_codigo_eol?: string;
  codigo_cargo?: string;
  readaptacao_tipo_laudo?: string;
  readaptacao_atividade?: string;
  tipo_vaga_ocupada?: string;
  liminar?: boolean;
  page?: number;
  page_size?: number;
}

export interface PaginaServidores {
  count: number;
  next: string | null;
  previous: string | null;
  results: ServidorAtivo[];
}
export const historicoAtualizacaoSchema = z.object({
  uuid: z.string(),
  servidor_uuid: z.string().optional(),
  servidor_registro_funcional: z.string().optional(),
  servidor_status: z.string().optional(),
  motivo: z.string(),
  data_documento: z.string(),
  documento: z
    .union([z.string(), z.null(), z.undefined()])
    .transform((valor) => valor ?? ""),
  criado_em: z.string().optional(),
  atualizado_em: z.string().optional(),
});
export type HistoricoAtualizacao = z.infer<typeof historicoAtualizacaoSchema>;

export const listaHistoricoAtualizacoesSchema = z.array(
  historicoAtualizacaoSchema,
);

export const payloadHistoricoAtualizacaoSchema = z.object({
  motivo: z.string(),
  data_documento: z.string(),
  documento: z.string(),
});
export type PayloadHistoricoAtualizacao = z.infer<
  typeof payloadHistoricoAtualizacaoSchema
>;

/** Campos que podem ser enviados no PATCH parcial do servidor ativo. */
export type CamposParciaisServidorAtivo = Partial<
  Omit<ServidorAtivo, "uuid" | "criado_em" | "atualizado_em">
>;

export class ServidorNaoEncontradoError extends Error {
  readonly codigo = "SERVIDOR_NAO_ENCONTRADO" as const;

  constructor(mensagem = "Servidor não encontrado") {
    super(mensagem);
    this.name = "ServidorNaoEncontradoError";
  }
}

/** Quando o BFF recusa o salvamento porque o cadastro mudou em paralelo. */
export class ErroCadastroDesatualizado extends Error {
  readonly codigo = "CADASTRO_DESATUALIZADO" as const;

  constructor(
    mensagem = "O cadastro foi alterado por outro usuário. Recarregue os dados e tente novamente.",
  ) {
    super(mensagem);
    this.name = "ErroCadastroDesatualizado";
  }
}
