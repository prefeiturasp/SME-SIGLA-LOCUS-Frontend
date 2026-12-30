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
  listaPaginadaRelatorioSchema,
  historicoAtualizacaoSchema,
  listaHistoricoAtualizacoesSchema,
  listaPaginadaServidoresSchema,
  listaServidoresSchema,
  opcoesServidorSchema,
  payloadHistoricoAtualizacaoSchema,
  ServidorNaoEncontradoError,
  servidorAtivoSchema,
  type CamposParciaisServidorAtivo,
  type ConsultaServidores,
  type PaginaServidores,
  type HistoricoAtualizacao,
  type OpcoesServidor,
  type PayloadHistoricoAtualizacao,
  type ServidorAtivo,
  type ServidorResumo,
} from "./tipos";

export * from "./tipos";

export type TipoBuscaServidores = "ativos" | "vacanciados";

export const URL = {
  servidores: () => `/api/v1/locus/servidores/`,
  opcoes: () => `/api/v1/locus/servidores/opcoes/`,
  servidor: (rf: string) =>
    `/api/v1/locus/servidores/${encodeURIComponent(rf)}/`,
  reativar: (rf: string) =>
    `/api/v1/servidores/${encodeURIComponent(rf)}/reativar/`,
  historicoAtualizacoes: (rf: string) =>
    `/api/v1/locus/servidores/${encodeURIComponent(rf)}/historico-atualizacoes/`,
};

export const LIMITE_SUGESTOES = 50;
export const TAMANHO_PAGINA_LISTA_COMPLETA = 500;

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

function paramsDaConsulta(consulta: ConsultaServidores): ConsultaServidores {
  const params: ConsultaServidores = { status: consulta.status };

  if (consulta.nome) params.nome = consulta.nome;
  if (consulta.registro_funcional) {
    params.registro_funcional = consulta.registro_funcional;
  }
  if (consulta.cpf) params.cpf = consulta.cpf;
  if (consulta.lotacao_dre) params.lotacao_dre = consulta.lotacao_dre;
  if (consulta.lotacao_codigo_eol) {
    params.lotacao_codigo_eol = consulta.lotacao_codigo_eol;
  }
  if (consulta.codigo_cargo) params.codigo_cargo = consulta.codigo_cargo;
  if (consulta.readaptacao_tipo_laudo) {
    params.readaptacao_tipo_laudo = consulta.readaptacao_tipo_laudo;
  }
  if (consulta.readaptacao_atividade) {
    params.readaptacao_atividade = consulta.readaptacao_atividade;
  }
  if (consulta.tipo_vaga_ocupada) {
    params.tipo_vaga_ocupada = consulta.tipo_vaga_ocupada;
  }
  if (consulta.liminar !== undefined) params.liminar = consulta.liminar;
  if (consulta.page) params.page = consulta.page;
  if (consulta.page_size) params.page_size = consulta.page_size;

  return params;
}

export const listarServidores = (
  consulta: ConsultaServidores,
  axiosRequestConfig?: AxiosRequestConfig,
) => {
  const controlador = new AbortController();

  const response: Promise<PaginaServidores> = http
    .get(URL.servidores(), {
      ...axiosRequestConfig,
      signal: axiosRequestConfig?.signal ?? controlador.signal,
      params: {
        ...paramsDaConsulta(consulta),
        ...axiosRequestConfig?.params,
      },
    })
    .then((resposta) => {
      const pagina = listaPaginadaRelatorioSchema.parse(resposta.data);
      return {
        count: pagina.count ?? pagina.results.length,
        next: pagina.next ?? pagina.links?.next ?? null,
        previous: pagina.previous ?? pagina.links?.previous ?? null,
        results: pagina.results,
      };
    });

  return { response, abort: () => controlador.abort() };
};

export const listarTodosServidores = (
  consulta: Omit<ConsultaServidores, "page" | "page_size">,
  axiosRequestConfig?: AxiosRequestConfig,
) => {
  const controlador = new AbortController();
  const signal = axiosRequestConfig?.signal ?? controlador.signal;

  const response: Promise<ServidorAtivo[]> = (async () => {
    const servidores: ServidorAtivo[] = [];
    let pagina = 1;
    let continuar = true;

    while (continuar) {
      const paginaAtual = await listarServidores(
        {
          ...consulta,
          page: pagina,
          page_size: TAMANHO_PAGINA_LISTA_COMPLETA,
        },
        { ...axiosRequestConfig, signal },
      ).response;
      servidores.push(...paginaAtual.results);
      continuar =
        paginaAtual.results.length > 0 &&
        (Boolean(paginaAtual.next) || servidores.length < paginaAtual.count);
      pagina += 1;
    }

    return servidores;
  })();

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

export const obterOpcoesServidor = (): Promise<OpcoesServidor> =>
  http
    .get(URL.opcoes())
    .then((resposta) => opcoesServidorSchema.parse(resposta.data));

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
