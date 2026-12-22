import { useCallback, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Dayjs } from "dayjs";
import { useForm } from "react-hook-form";
import { useNotificacao } from "@/hooks/useNotificacao";
import {
  formRegistrarAtualizacaoSchema,
  type FormRegistrarAtualizacao,
  validarRegistroAtualizacao,
} from "@/paginas/validacoes/registrarAtualizacao";
import type { EstadoRegistrarAtualizacao } from "./type";
import { usePostHistoricoAtualizacao } from "./usePostHistoricoAtualizacao";

const VALORES_INICIAIS: FormRegistrarAtualizacao = {
  motivo: "",
  dataDocumento: null,
  documento: "",
};

export function useRegistrarAtualizacao(): EstadoRegistrarAtualizacao {
  const { rf = "" } = useParams();
  const notificacao = useNotificacao();
  const postHistorico = usePostHistoricoAtualizacao(rf);

  const form = useForm<FormRegistrarAtualizacao>({
    resolver: zodResolver(formRegistrarAtualizacaoSchema),
    defaultValues: VALORES_INICIAIS,
    mode: "onSubmit",
  });

  const [aberto, setAberto] = useState(false);
  const motivo = form.watch("motivo") || undefined;
  const dataDocumento = form.watch("dataDocumento");
  const documento = form.watch("documento");
  const erroMotivo = form.formState.errors.motivo?.message;
  const erroDataDocumento = form.formState.errors.dataDocumento?.message;

  const abrir = useCallback(() => {
    form.reset(VALORES_INICIAIS);
    setAberto(true);
  }, [form]);

  const fechar = useCallback(() => {
    if (postHistorico.isPending) return;
    setAberto(false);
    form.reset(VALORES_INICIAIS);
  }, [form, postHistorico.isPending]);

  const alterarMotivo = useCallback(
    (valor?: string) => {
      form.setValue("motivo", valor ?? "");
      form.clearErrors("motivo");
    },
    [form],
  );

  const alterarDataDocumento = useCallback(
    (valor: Dayjs | null) => {
      form.setValue("dataDocumento", valor);
      form.clearErrors("dataDocumento");
    },
    [form],
  );

  const alterarDocumento = useCallback(
    (valor: string) => {
      form.setValue("documento", valor);
    },
    [form],
  );

  const registrar = useCallback(() => {
    const valores = form.getValues();
    const validacao = validarRegistroAtualizacao({
      motivo: valores.motivo,
      dataDocumento: valores.dataDocumento,
    });

    if (!validacao.ok) {
      if (validacao.erroMotivo) {
        form.setError("motivo", { message: validacao.erroMotivo });
      }
      if (validacao.erroDataDocumento) {
        form.setError("dataDocumento", {
          message: validacao.erroDataDocumento,
        });
      }
      return;
    }

    void postHistorico
      .mutateAsync({
        motivo: valores.motivo.trim(),
        data_documento: valores.dataDocumento!.format("YYYY-MM-DD"),
        documento: valores.documento.trim(),
      })
      .then(() => {
        notificacao.sucesso({
          titulo: "Sucesso!",
          texto: "A atualização foi registrada.",
        });
        setAberto(false);
        form.reset(VALORES_INICIAIS);
      })
      .catch(() => {
        notificacao.erro({
          titulo: "Erro",
          texto:
            "Não conseguimos registrar a atualização. Por favor, tente novamente!",
        });
      });
  }, [form, notificacao, postHistorico]);

  return useMemo(
    () => ({
      aberto,
      motivo,
      dataDocumento,
      documento,
      erroMotivo,
      erroDataDocumento,
      abrir,
      fechar,
      alterarMotivo,
      alterarDataDocumento,
      alterarDocumento,
      registrar,
      registrando: postHistorico.isPending,
    }),
    [
      aberto,
      motivo,
      dataDocumento,
      documento,
      erroMotivo,
      erroDataDocumento,
      abrir,
      fechar,
      alterarMotivo,
      alterarDataDocumento,
      alterarDocumento,
      registrar,
      postHistorico.isPending,
    ],
  );
}

export default useRegistrarAtualizacao;
