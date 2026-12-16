import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Dayjs } from "dayjs";
import { isAxiosError } from "axios";
import { useNotificacao } from "@/hooks/useNotificacao";
import { API } from "@/servicos";
import {
  ErroCadastroDesatualizado,
  type ServidorAtivo,
} from "@/servicos/recursos/servidores";
import {
  historicoAtualizacoesEstatico,
  type AbaUnidade,
  type RegistroAtualizacao,
} from "../dados/dadosEstaticos";
import {
  apenasCamposAlterados,
  converterServidorAtivoEmFormulario,
  prepararCamposEditaveisParaEnvio,
  type FormularioServidorAtivo,
} from "../dados/mapearServidorAtivo";

export const chaveConsultaCadastroAtivo = (rf: string) =>
  ["servidor-ativo", rf] as const;

export interface ErrosValidacaoServidor {
  [campo: string]: string | undefined;
}

export interface EstadoDetalheServidor {
  servidor: FormularioServidorAtivo["servidor"];
  registroFuncional: string;
  cl: string;
  vinculo: string;
  cpf: string;
  cargoAtual: string;
  codigoCargo: string;
  situacaoCargoBase: string;
  atividade: string;
  tipoVaga: string;
  dataRetorno: Dayjs | null;
  realocado: boolean;
  abaUnidade: AbaUnidade;
  lotacao: FormularioServidorAtivo["lotacao"];
  exercicio: FormularioServidorAtivo["exercicio"];
  codigoEol: string;
  tipoLotacao?: string;
  selecionarAbaUnidade: (aba: AbaUnidade) => void;
  classificacaoGeral: string;
  classificacaoNna: string;
  classificacaoPcd: string;
  dataConvocacao: Dayjs | null;
  dataEscolhaConcurso: Dayjs | null;
  dataNomeacao: Dayjs | null;
  liminar: boolean;
  remocao: boolean;
  tipoLaudo?: string;
  atividadeReadaptacao?: string;
  dataEscolhaEncerramento: Dayjs | null;
  historico: RegistroAtualizacao[];
  painelHistoricoAberto: boolean;
  abrirPainelHistorico: () => void;
  fecharPainelHistorico: () => void;
  carregando: boolean;
  salvando: boolean;
  erroCarregamento?: string;
  errosValidacao: ErrosValidacaoServidor;
  alterarCampo: <K extends keyof FormularioServidorAtivo>(
    campo: K,
    valor: FormularioServidorAtivo[K],
  ) => void;
  salvar: () => Promise<void>;
  recarregar: () => void;
}

function extrairErrosDeValidacao(erro: unknown): ErrosValidacaoServidor {
  if (!isAxiosError(erro) || !erro.response || erro.response.status !== 400) {
    return {};
  }
  const dados = erro.response.data;
  if (!dados || typeof dados !== "object") return {};

  const erros: ErrosValidacaoServidor = {};
  for (const [campo, valor] of Object.entries(dados)) {
    if (Array.isArray(valor) && typeof valor[0] === "string") {
      erros[campo] = valor[0];
    } else if (typeof valor === "string") {
      erros[campo] = valor;
    }
  }
  return erros;
}

function formularioVazio(rf: string): FormularioServidorAtivo {
  return {
    servidor: {
      nome: "-",
      situacao: "Ativo",
      complemento: "Cadastro funcional individual",
      registroFuncional: rf,
      cpf: "-",
      cargoAtual: "-",
      codigoCargo: "-",
    },
    registroFuncional: rf,
    cl: "-",
    vinculo: "-",
    cpf: "-",
    cargoAtual: "-",
    codigoCargo: "-",
    situacaoCargoBase: "",
    atividade: "",
    tipoVaga: "",
    dataRetorno: null,
    realocado: false,
    abaUnidade: "lotacao",
    lotacao: { codigoEol: "-", tipo: "-", dre: "-", nomeUnidade: "-" },
    exercicio: { codigoEol: "-", tipo: "-", dre: "-", nomeUnidade: "-" },
    tipoLotacao: "",
    classificacaoGeral: "-",
    classificacaoNna: "-",
    classificacaoPcd: "-",
    dataConvocacao: null,
    dataEscolhaConcurso: null,
    dataNomeacao: null,
    liminar: false,
    remocao: false,
    tipoLaudo: "",
    atividadeReadaptacao: "",
    dataEscolhaEncerramento: null,
  };
}

export function useDetalheServidor(opcoes?: {
  carregarDoServidor?: boolean;
  formularioInicial?: FormularioServidorAtivo;
}): EstadoDetalheServidor {
  const carregarDoServidor = opcoes?.carregarDoServidor ?? true;
  const { rf = "" } = useParams();
  const notificacao = useNotificacao();
  const clienteConsultas = useQueryClient();

  const consultaDoCadastro = useQuery({
    queryKey: chaveConsultaCadastroAtivo(rf),
    queryFn: () => API.Servidores.obterServidorAtivo(rf).response,
    enabled: carregarDoServidor && Boolean(rf),
  });

  const [formulario, setFormulario] = useState<FormularioServidorAtivo | null>(
    () => (carregarDoServidor ? null : (opcoes?.formularioInicial ?? null)),
  );
  const [valoresOriginais, setValoresOriginais] = useState<Record<
    string,
    string | boolean | null
  > | null>(() =>
    carregarDoServidor || !opcoes?.formularioInicial
      ? null
      : prepararCamposEditaveisParaEnvio(opcoes.formularioInicial),
  );
  const [errosValidacao, setErrosValidacao] = useState<ErrosValidacaoServidor>(
    {},
  );
  const [painelHistoricoAberto, setPainelHistoricoAberto] = useState(false);

  useEffect(() => {
    if (!carregarDoServidor || !consultaDoCadastro.data) return;
    const formularioCarregado = converterServidorAtivoEmFormulario(
      consultaDoCadastro.data,
    );
    setFormulario(formularioCarregado);
    setValoresOriginais(
      prepararCamposEditaveisParaEnvio(formularioCarregado),
    );
    setErrosValidacao({});
  }, [carregarDoServidor, consultaDoCadastro.data]);

  const salvamentoDoCadastro = useMutation({
    mutationFn: (camposAlterados: Partial<ServidorAtivo>) =>
      API.Servidores.atualizarServidorAtivo(rf, camposAlterados).response,
    onSuccess: (cadastroAtualizado) => {
      clienteConsultas.setQueryData(
        chaveConsultaCadastroAtivo(rf),
        cadastroAtualizado,
      );
      const formularioAtualizado =
        converterServidorAtivoEmFormulario(cadastroAtualizado);
      setFormulario(formularioAtualizado);
      setValoresOriginais(
        prepararCamposEditaveisParaEnvio(formularioAtualizado),
      );
      setErrosValidacao({});
      notificacao.sucesso({
        titulo: "Sucesso!",
        texto: "A atualização foi registrada.",
      });
    },
  });

  const selecionarAbaUnidade = useCallback((aba: AbaUnidade) => {
    setFormulario((atual) => (atual ? { ...atual, abaUnidade: aba } : atual));
  }, []);

  const alterarCampo = useCallback(
    <K extends keyof FormularioServidorAtivo>(
      campo: K,
      valor: FormularioServidorAtivo[K],
    ) => {
      setFormulario((atual) => {
        if (!atual) return atual;
        return { ...atual, [campo]: valor };
      });
      setErrosValidacao((atual) => {
        if (Object.keys(atual).length === 0) return atual;
        return {};
      });
    },
    [],
  );

  const salvar = useCallback(async () => {
    if (!formulario || !valoresOriginais) return;

    const camposAlterados = apenasCamposAlterados(
      valoresOriginais,
      prepararCamposEditaveisParaEnvio(formulario),
    );

    if (Object.keys(camposAlterados).length === 0) {
      notificacao.info({
        titulo: "Nenhuma alteração",
        texto: "Altere algum campo antes de salvar.",
      });
      return;
    }

    try {
      await salvamentoDoCadastro.mutateAsync(camposAlterados);
    } catch (erro) {
      if (erro instanceof ErroCadastroDesatualizado) {
        notificacao.erro({
          titulo: "Cadastro desatualizado",
          texto: erro.message,
        });
        return;
      }

      const errosDoBackend = extrairErrosDeValidacao(erro);
      if (Object.keys(errosDoBackend).length > 0) {
        setErrosValidacao(errosDoBackend);
        return;
      }

      notificacao.erro({
        titulo: "Erro",
        texto:
          "Não conseguimos salvar a atualização. Por favor, tente novamente!",
      });
    }
  }, [formulario, valoresOriginais, salvamentoDoCadastro, notificacao]);

  const historico = useMemo(
    () => (painelHistoricoAberto ? historicoAtualizacoesEstatico : []),
    [painelHistoricoAberto],
  );

  const formularioVisivel = formulario ?? formularioVazio(rf);

  const unidadeSelecionada =
    formularioVisivel.abaUnidade === "lotacao"
      ? formularioVisivel.lotacao
      : formularioVisivel.exercicio;

  return useMemo(
    () => ({
      servidor: formularioVisivel.servidor,
      registroFuncional: formularioVisivel.registroFuncional,
      cl: formularioVisivel.cl,
      vinculo: formularioVisivel.vinculo,
      cpf: formularioVisivel.cpf,
      cargoAtual: formularioVisivel.cargoAtual,
      codigoCargo: formularioVisivel.codigoCargo,
      situacaoCargoBase: formularioVisivel.situacaoCargoBase,
      atividade: formularioVisivel.atividade,
      tipoVaga: formularioVisivel.tipoVaga,
      dataRetorno: formularioVisivel.dataRetorno,
      realocado: formularioVisivel.realocado,
      abaUnidade: formularioVisivel.abaUnidade,
      lotacao: formularioVisivel.lotacao,
      exercicio: formularioVisivel.exercicio,
      codigoEol: unidadeSelecionada.codigoEol,
      tipoLotacao: formularioVisivel.tipoLotacao || undefined,
      selecionarAbaUnidade,
      classificacaoGeral: formularioVisivel.classificacaoGeral,
      classificacaoNna: formularioVisivel.classificacaoNna,
      classificacaoPcd: formularioVisivel.classificacaoPcd,
      dataConvocacao: formularioVisivel.dataConvocacao,
      dataEscolhaConcurso: formularioVisivel.dataEscolhaConcurso,
      dataNomeacao: formularioVisivel.dataNomeacao,
      liminar: formularioVisivel.liminar,
      remocao: formularioVisivel.remocao,
      tipoLaudo: formularioVisivel.tipoLaudo || undefined,
      atividadeReadaptacao:
        formularioVisivel.atividadeReadaptacao || undefined,
      dataEscolhaEncerramento: formularioVisivel.dataEscolhaEncerramento,
      historico,
      painelHistoricoAberto,
      abrirPainelHistorico: () => setPainelHistoricoAberto(true),
      fecharPainelHistorico: () => setPainelHistoricoAberto(false),
      carregando: carregarDoServidor && consultaDoCadastro.isLoading,
      salvando: salvamentoDoCadastro.isPending,
      erroCarregamento:
        carregarDoServidor && consultaDoCadastro.isError
          ? "Não conseguimos carregar o cadastro. Por favor, tente novamente!"
          : undefined,
      errosValidacao,
      alterarCampo,
      salvar,
      recarregar: () => {
        void consultaDoCadastro.refetch();
      },
    }),
    [
      formularioVisivel,
      unidadeSelecionada.codigoEol,
      selecionarAbaUnidade,
      historico,
      painelHistoricoAberto,
      carregarDoServidor,
      consultaDoCadastro.isLoading,
      consultaDoCadastro.isError,
      consultaDoCadastro.refetch,
      salvamentoDoCadastro.isPending,
      errosValidacao,
      alterarCampo,
      salvar,
    ],
  );
}

export default useDetalheServidor;
