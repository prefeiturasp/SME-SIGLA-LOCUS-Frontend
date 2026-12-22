import type { Dayjs } from "dayjs";
import { z } from "zod";
import { MENSAGENS_VALIDACAO } from "./registrarUnidadeEducacional";

const dataDocumentoSchema = z.custom<Dayjs | null>(
  (valor) =>
    valor === null ||
    (typeof valor === "object" &&
      valor !== null &&
      "isValid" in valor &&
      typeof (valor as Dayjs).isValid === "function"),
);

export const formRegistrarAtualizacaoSchema = z.object({
  motivo: z
    .string({
      required_error: MENSAGENS_VALIDACAO.campoObrigatorio,
      invalid_type_error: MENSAGENS_VALIDACAO.campoObrigatorio,
    })
    .trim()
    .min(1, { message: MENSAGENS_VALIDACAO.campoObrigatorio }),
  dataDocumento: dataDocumentoSchema.refine(
    (valor) => Boolean(valor?.isValid()),
    { message: MENSAGENS_VALIDACAO.campoObrigatorio },
  ),
  documento: z.string(),
});

export type FormRegistrarAtualizacao = z.infer<
  typeof formRegistrarAtualizacaoSchema
>;

export interface ErrosRegistroAtualizacao {
  erroMotivo?: string;
  erroDataDocumento?: string;
}

export interface DadosValidacaoRegistroAtualizacao {
  motivo?: string;
  dataDocumento: Dayjs | null;
}

export function validarRegistroAtualizacao(
  dados: DadosValidacaoRegistroAtualizacao,
): ErrosRegistroAtualizacao & { ok: boolean } {
  const erros: ErrosRegistroAtualizacao = {};

  if (!dados.motivo?.trim()) {
    erros.erroMotivo = MENSAGENS_VALIDACAO.campoObrigatorio;
  }

  if (!dados.dataDocumento) {
    erros.erroDataDocumento = MENSAGENS_VALIDACAO.campoObrigatorio;
  }

  return {
    ok: Object.keys(erros).length === 0,
    ...erros,
  };
}
