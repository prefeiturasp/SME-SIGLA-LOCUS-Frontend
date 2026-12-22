import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { useNotificacao } from "@/hooks/useNotificacao";
import { API } from "@/servicos";
import {
  ServidorNaoEncontradoError,
  type TipoBuscaServidores,
} from "@/servicos/recursos/servidores";
import { catalogoFiltrosServidores } from "../dados/catalogoFiltrosServidores";
import { TAMANHO_PAGINA_SERVIDORES } from "../dados/dadosEstaticos";
import type {
  ErrosValidacaoFiltros,
  EstadoServidoresAtivos,
  FiltrosServidores,
  ServidorAtivo,
} from "../type";
import { mapearServidorRelatorio } from "../dados/mapearServidorRelatorio";
import { montarDetalhesServidor } from "../dados/montarDetalhesServidor";
import {
  montarParametrosConsulta,
  statusDaConsulta,
} from "../dados/montarParametrosConsulta";
import { useGetServidorRelatorio } from "./useGetServidorRelatorio";
import {
  chaveUltimaListagemServidores,
  useGetServidoresRelatorio,
} from "./useGetServidoresRelatorio";

export const MENSAGEM_ERRO_LISTAGEM =
  "Não conseguimos buscar os servidores. Por favor, tente novamente!";
export const MENSAGEM_ERRO_DETALHE =
  "Não conseguimos carregar os dados do servidor. Por favor, tente novamente!";
export const MENSAGEM_SERVIDOR_NAO_ENCONTRADO =
  "Não encontramos o servidor selecionado.";

const PAGINA_VAZIA = { results: [] as ServidorAtivo[], count: 0 };

const CAMPOS_API_PARA_FORM: Record<string, keyof FiltrosServidores> = {
  nome: "nome",
  registro_funcional: "rf",
  cpf: "cpf",
  lotacao_dre: "dre",
  lotacao_codigo_eol: "unidadeEducacional",
  codigo_cargo: "cargoAtual",
  liminar: "liminar",
};

function extrairErrosDeValidacao(erro: unknown): ErrosValidacaoFiltros {
  if (!isAxiosError(erro) || !erro.response?.data) return {};
  const dados = erro.response.data as Record<string, unknown>;
  const erros: ErrosValidacaoFiltros = {};

  Object.entries(CAMPOS_API_PARA_FORM).forEach(([campoApi, campoForm]) => {
    const valor = dados[campoApi];
    if (typeof valor === "string" && valor.trim()) {
      erros[campoForm] = valor;
      return;
    }
    if (Array.isArray(valor) && typeof valor[0] === "string") {
      erros[campoForm] = valor[0];
    }
  });

  return erros;
}

export function useServidoresAtivos(
  tipoBusca: TipoBuscaServidores = "ativos",
): EstadoServidoresAtivos {
  const notificacao = useNotificacao();
  const clienteConsultas = useQueryClient();
  const [rfDetalhe, setRfDetalhe] = useState("");
  const [buscaRealizada, setBuscaRealizada] = useState(false);
  const [filtrosAplicados, setFiltrosAplicados] =
    useState<FiltrosServidores | null>(null);
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [tamanhoPagina, setTamanhoPagina] = useState(TAMANHO_PAGINA_SERVIDORES);
  const erroDetalheNotificado = useRef<unknown>(null);

  const consulta = filtrosAplicados
    ? montarParametrosConsulta(
        tipoBusca,
        filtrosAplicados,
        paginaAtual,
        tamanhoPagina,
      )
    : null;
  const listagem = useGetServidoresRelatorio(consulta);
  const getServidor = useGetServidorRelatorio(rfDetalhe);

  const buscarServidores = useCallback((filtros: FiltrosServidores) => {
    setFiltrosAplicados(filtros);
    setPaginaAtual(1);
    setBuscaRealizada(true);
  }, []);

  const fecharPainelDetalhes = useCallback(() => {
    setRfDetalhe("");
  }, []);

  const limparFiltros = useCallback(() => {
    setFiltrosAplicados(null);
    setPaginaAtual(1);
    setTamanhoPagina(TAMANHO_PAGINA_SERVIDORES);
    setBuscaRealizada(false);
    clienteConsultas.removeQueries({
      queryKey: chaveUltimaListagemServidores(statusDaConsulta(tipoBusca)),
    });
    setRfDetalhe("");
  }, [clienteConsultas, tipoBusca]);

  const mudarPagina = useCallback((pagina: number, novoTamanho: number) => {
    setPaginaAtual(pagina);
    setTamanhoPagina(novoTamanho);
  }, []);

  const obterServidoresParaExportacao = useCallback(async () => {
    if (!filtrosAplicados) return [];
    const servidores = await API.Servidores.listarTodosServidores(
      montarParametrosConsulta(tipoBusca, filtrosAplicados),
    ).response;
    return servidores.map(mapearServidorRelatorio);
  }, [filtrosAplicados, tipoBusca]);

  const abrirPainelDetalhes = useCallback((servidor: ServidorAtivo) => {
    erroDetalheNotificado.current = null;
    setRfDetalhe(servidor.id);
  }, []);

  useEffect(() => {
    if (!rfDetalhe || !getServidor.isError) return;
    if (erroDetalheNotificado.current === getServidor.error) return;

    erroDetalheNotificado.current = getServidor.error;
    setRfDetalhe("");
    notificacao.erro({
      titulo: "Erro!",
      texto:
        getServidor.error instanceof ServidorNaoEncontradoError
          ? MENSAGEM_SERVIDOR_NAO_ENCONTRADO
          : MENSAGEM_ERRO_DETALHE,
    });
  }, [getServidor.error, getServidor.isError, notificacao, rfDetalhe]);

  const errosValidacao = useMemo(
    () => (listagem.isError ? extrairErrosDeValidacao(listagem.error) : {}),
    [listagem.error, listagem.isError],
  );

  const paginaAtualDaConsulta =
    listagem.data ??
    clienteConsultas.getQueryData<{
      results: ServidorAtivo[];
      count: number;
    }>(chaveUltimaListagemServidores(statusDaConsulta(tipoBusca))) ??
    PAGINA_VAZIA;
  const servidores = buscaRealizada ? paginaAtualDaConsulta.results : [];
  const detalhes = useMemo(() => {
    if (!getServidor.data) return [];
    return montarDetalhesServidor(
      mapearServidorRelatorio(getServidor.data),
      tipoBusca === "vacanciados" ? "Último cargo" : "Cargo atual",
    );
  }, [getServidor.data, tipoBusca]);
  const erroListagem =
    listagem.isError && Object.keys(errosValidacao).length === 0
      ? MENSAGEM_ERRO_LISTAGEM
      : undefined;
  const painelDetalhesAberto = Boolean(rfDetalhe) && !getServidor.isError;

  return useMemo(
    () => ({
      detalhes,
      servidores,
      totalServidores: buscaRealizada ? paginaAtualDaConsulta.count : 0,
      buscaRealizada,
      paginaAtual,
      tamanhoPagina,
      carregando: listagem.isFetching,
      carregandoDetalhes: Boolean(rfDetalhe) && getServidor.isFetching,
      erroListagem,
      errosValidacao,
      opcoesDre: catalogoFiltrosServidores.dre,
      opcoesCargo: catalogoFiltrosServidores.cargoAtual,
      opcoesUnidade: catalogoFiltrosServidores.unidadeEducacional,
      buscarServidores,
      limparFiltros,
      mudarPagina,
      obterServidoresParaExportacao,
      painelDetalhesAberto,
      abrirPainelDetalhes,
      fecharPainelDetalhes,
    }),
    [
      detalhes,
      servidores,
      paginaAtualDaConsulta.count,
      buscaRealizada,
      paginaAtual,
      tamanhoPagina,
      listagem.isFetching,
      rfDetalhe,
      getServidor.isFetching,
      erroListagem,
      errosValidacao,
      buscarServidores,
      limparFiltros,
      mudarPagina,
      obterServidoresParaExportacao,
      painelDetalhesAberto,
      abrirPainelDetalhes,
      fecharPainelDetalhes,
    ],
  );
}

export default useServidoresAtivos;
