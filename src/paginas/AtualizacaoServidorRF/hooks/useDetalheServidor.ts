import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { useNotificacao } from "@/hooks/useNotificacao";
import {
  CAMPOS_API_PARA_FORM,
  formServidorAtivoSchema,
} from "@/paginas/validacoes/servidorAtivo";
import { caminhoAtualizacaoVacanciaServidor } from "@/rotas/caminhos";
import { ErroCadastroDesatualizado } from "@/servicos/recursos/servidores";
import { mapearHistoricoAtualizacao } from "../dados/mapearHistoricoAtualizacao";
import {
  apenasCamposAlterados,
  converterServidorAtivoEmForm,
  perfilVaiFicarVacanciado,
  prepararCamposEditaveisParaEnvio,
  type FormServidorAtivo,
} from "../dados/mapearServidorAtivo";
import type { DetalheServidor } from "./type";
import { useGetHistoricoAtualizacoes } from "./useGetHistoricoAtualizacoes";
import { useGetServidorAtivo } from "./useGetServidorAtivo";
import {
  extrairErrosDeValidacao,
  usePatchServidorAtivo,
} from "./usePatchServidorAtivo";

export function useDetalheServidor(): DetalheServidor {
  const { rf = "" } = useParams();
  const navigate = useNavigate();
  const notificacao = useNotificacao();

  const getServidor = useGetServidorAtivo(rf);
  const patchServidor = usePatchServidorAtivo(rf);
  const [painelHistoricoAberto, setPainelHistoricoAberto] = useState(false);
  const getHistorico = useGetHistoricoAtualizacoes(rf, painelHistoricoAberto);

  const form = useForm<FormServidorAtivo>({
    resolver: zodResolver(formServidorAtivoSchema),
    mode: "onSubmit",
  });

  const valoresOriginais = useRef<Record<
    string,
    string | boolean | null
  > | null>(null);
  const aplicarCadastro = useCallback(
    (formCarregado: FormServidorAtivo) => {
      form.reset(formCarregado);
      valoresOriginais.current =
        prepararCamposEditaveisParaEnvio(formCarregado);
    },
    [form],
  );

  useLayoutEffect(() => {
    if (!getServidor.data) return;
    aplicarCadastro(converterServidorAtivoEmForm(getServidor.data));
  }, [aplicarCadastro, getServidor.data]);

  const salvar = useCallback(async () => {
    await form.handleSubmit(
      async (formAtual) => {
        if (!valoresOriginais.current) return;

        const camposAlterados = apenasCamposAlterados(
          valoresOriginais.current,
          prepararCamposEditaveisParaEnvio(formAtual),
        );

        if (Object.keys(camposAlterados).length === 0) {
          return;
        }

        try {
          const perfilVacanciado = perfilVaiFicarVacanciado(camposAlterados);
          const cadastroAtualizado =
            await patchServidor.mutateAsync(camposAlterados);
          notificacao.sucesso({
            titulo: "Sucesso!",
            texto: "A atualização foi registrada.",
          });

          if (perfilVacanciado) {
            navigate(caminhoAtualizacaoVacanciaServidor(rf), { replace: true });
            return;
          }

          aplicarCadastro(
            converterServidorAtivoEmForm(cadastroAtualizado),
          );
        } catch (erro) {
          if (erro instanceof ErroCadastroDesatualizado) {
            notificacao.erro({
              titulo: "Cadastro desatualizado",
              texto: erro.message,
            });
            return;
          }

          const errosDoBackend = extrairErrosDeValidacao(erro);
          const camposComErro = Object.entries(errosDoBackend);
          if (camposComErro.length > 0) {
            for (const [campoApi, mensagem] of camposComErro) {
              const campoForm =
                CAMPOS_API_PARA_FORM[
                  campoApi as keyof typeof CAMPOS_API_PARA_FORM
                ];
              if (campoForm) {
                form.setError(campoForm, { message: mensagem });
              }
            }
          }
        }
      },
      () => {
        notificacao.erro({
          titulo: "Revise o cadastro",
          texto: "Há campos inválidos. Corrija-os antes de salvar.",
        });
      },
    )();
  }, [aplicarCadastro, form, navigate, notificacao, patchServidor, rf]);

  const formCarregado = getServidor.data
    ? converterServidorAtivoEmForm(getServidor.data)
    : null;
  const formAtual = useWatch({ control: form.control }) as FormServidorAtivo;
  const possuiAlteracoes = Boolean(
    valoresOriginais.current &&
      formAtual.servidor &&
      Object.keys(
        apenasCamposAlterados(
          valoresOriginais.current,
          prepararCamposEditaveisParaEnvio(formAtual),
        ),
      ).length > 0,
  );

  return {
    form,
    dadosServidor: formAtual.servidor
      ? formAtual
      : formCarregado,
    formPronto: Boolean(formAtual.servidor),
    historico: (getHistorico.data ?? []).map(mapearHistoricoAtualizacao),
    painelHistoricoAberto,
    abrirPainelHistorico: () => setPainelHistoricoAberto(true),
    fecharPainelHistorico: () => setPainelHistoricoAberto(false),
    carregando: getServidor.isLoading,
    carregandoHistorico: getHistorico.isLoading || getHistorico.isFetching,
    erroHistorico: getHistorico.isError
      ? "Não conseguimos carregar o histórico. Por favor, tente novamente!"
      : undefined,
    salvando: patchServidor.isPending,
    possuiAlteracoes,
    erroCarregamento: getServidor.isError
      ? "Não conseguimos carregar o cadastro. Por favor, tente novamente!"
      : undefined,
    salvar,
    recarregar: () => {
      void getServidor.refetch();
    },
  };
}

export default useDetalheServidor;
