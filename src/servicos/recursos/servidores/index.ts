import type { AxiosRequestConfig } from "axios";
import { isAxiosError } from "axios";
import { servidoresExemplo } from "@/paginas/BuscaServidorRF/dados/dadosEstaticos";
import { http } from "@/servicos/http";
import {
  respostaOperacaoSchema,
  type RespostaOperacao,
} from "../unidadesEducacionais/tipos";
import {
  ErroCadastroDesatualizado,
  historicoAtualizacaoSchema,
  listaHistoricoAtualizacoesSchema,
  listaPaginadaServidoresSchema,
  listaServidoresSchema,
  payloadHistoricoAtualizacaoSchema,
  ServidorNaoEncontradoError,
  servidorAtivoSchema,
  type CamposParciaisServidorAtivo,
  type HistoricoAtualizacao,
  type PayloadHistoricoAtualizacao,
  type ServidorAtivo,
  type ServidorResumo,
} from "./tipos";

export * from "./tipos";

export type TipoBuscaServidores = "ativos" | "vacanciados";

export const URL = {
  servidores: () => `/api/v1/locus/servidores/`,
  servidor: (rf: string) =>
    `/api/v1/locus/servidores/${encodeURIComponent(rf)}/`,
  reativar: (rf: string) =>
    `/api/v1/servidores/${encodeURIComponent(rf)}/reativar/`,
  historicoAtualizacoes: (rf: string) =>
    `/api/v1/locus/servidores/${encodeURIComponent(rf)}/historico-atualizacoes/`,
};

export const LIMITE_SUGESTOES = 50;

function statusDaBusca(tipoBusca: TipoBuscaServidores): "ATIVO" | "VACANCIADO" {
  return tipoBusca === "vacanciados" ? "VACANCIADO" : "ATIVO";
}

function montarResumoDoServidor(item: {
  registro_funcional: string;
  nome: string;
  cpf: string;
}): ServidorResumo {
  return {
    rf: item.registro_funcional,
    nome: item.nome,
    cpf: item.cpf,
  };
}

export const pesquisarServidores = (
  termo: string,
  axiosRequestConfig?: AxiosRequestConfig,
  tipoBusca: TipoBuscaServidores = "ativos",
) => {
  const controlador = new AbortController();

  const response: Promise<ServidorResumo[]> = http
    .get(URL.servidores(), {
      ...axiosRequestConfig,
      signal: axiosRequestConfig?.signal ?? controlador.signal,
      params: {
        status: statusDaBusca(tipoBusca),
        search: termo.trim(),
        page_size: LIMITE_SUGESTOES,
        ...axiosRequestConfig?.params,
      },
    })
    .then((resposta) => {
      const pagina = listaPaginadaServidoresSchema.parse(resposta.data);
      return listaServidoresSchema.parse(
        pagina.results.map(montarResumoDoServidor),
      );
    });

  return { response, abort: () => controlador.abort() };
};

export const obterServidorAtivo = (
  rf: string,
  axiosRequestConfig?: AxiosRequestConfig,
) => {
  const controlador = new AbortController();

  const response: Promise<ServidorAtivo> = http
    .get(URL.servidor(rf), {
      ...axiosRequestConfig,
      signal: axiosRequestConfig?.signal ?? controlador.signal,
    })
    .then((resposta) => servidorAtivoSchema.parse(resposta.data))
    .catch((erro) => {
      if (isAxiosError(erro) && erro.response?.status === 404) {
        throw new ServidorNaoEncontradoError();
      }
      throw erro;
    });

  return { response, abort: () => controlador.abort() };
};

function tratarServidorInexistente(erro: unknown): never {
  if (isAxiosError(erro) && erro.response?.status === 404) {
    throw new ServidorNaoEncontradoError();
  }
  throw erro;
}

export const obterHistoricoAtualizacoes = (
  rf: string,
  axiosRequestConfig?: AxiosRequestConfig,
) => {
  const controlador = new AbortController();

  const response: Promise<HistoricoAtualizacao[]> = http
    .get(URL.historicoAtualizacoes(rf), {
      ...axiosRequestConfig,
      signal: axiosRequestConfig?.signal ?? controlador.signal,
    })
    .then((resposta) =>
      listaHistoricoAtualizacoesSchema.parse(resposta.data),
    )
    .catch(tratarServidorInexistente);

  return { response, abort: () => controlador.abort() };
};

export const criarHistoricoAtualizacao = (
  rf: string,
  payload: PayloadHistoricoAtualizacao,
  axiosRequestConfig?: AxiosRequestConfig,
) => {
  const controlador = new AbortController();
  const corpo = payloadHistoricoAtualizacaoSchema.parse(payload);

  const response: Promise<HistoricoAtualizacao> = http
    .post(URL.historicoAtualizacoes(rf), corpo, {
      ...axiosRequestConfig,
      signal: axiosRequestConfig?.signal ?? controlador.signal,
    })
    .then((resposta) => historicoAtualizacaoSchema.parse(resposta.data))
    .catch(tratarServidorInexistente);

  return { response, abort: () => controlador.abort() };
};

export const atualizarServidorAtivo = (
  rf: string,
  camposAlterados: CamposParciaisServidorAtivo,
  axiosRequestConfig?: AxiosRequestConfig,
) => {
  const controlador = new AbortController();

  const response: Promise<ServidorAtivo> = http
    .patch(URL.servidor(rf), camposAlterados, {
      ...axiosRequestConfig,
      signal: axiosRequestConfig?.signal ?? controlador.signal,
    })
    .then((resposta) => servidorAtivoSchema.parse(resposta.data))
    .catch((erro) => {
      if (isAxiosError(erro) && erro.response?.status === 409) {
        throw new ErroCadastroDesatualizado();
      }
      throw erro;
    });

  return { response, abort: () => controlador.abort() };
};

function deveSimularErroReativacao(): boolean {
  if (typeof window === "undefined") return false;
  return new URLSearchParams(window.location.search).get("erro") === "1";
}

export const reativarServidor = (
  rf: string,
  _axiosRequestConfig?: AxiosRequestConfig,
) => {
  const controlador = new AbortController();

  const response: Promise<RespostaOperacao> = Promise.resolve().then(() => {
    if (deveSimularErroReativacao()) {
      throw new Error("Erro simulado na reativação do servidor");
    }

    if (!servidoresExemplo.some((servidor) => servidor.rf === rf)) {
      throw new ServidorNaoEncontradoError();
    }

    return respostaOperacaoSchema.parse({
      sucesso: true,
      mensagem: "O perfil do servidor foi reativado.",
    });
  });

  return { response, abort: () => controlador.abort() };
};
