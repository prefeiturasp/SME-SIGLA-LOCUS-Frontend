import { http } from "@/servicos/http";
import type { ServidorAtivo } from "@/servicos/recursos/servidores";

export const servidorRelatorioAtivo: ServidorAtivo = {
  uuid: "1",
  nome: "Maria Silva Santos",
  registro_funcional: "134397",
  cpf: "048.883.286-17",
  cl: "01",
  vinculo: "60112",
  cargo_atual: "PROFESSOR DE EDUCACAO INFANTIL",
  codigo_cargo: "1001",
  situacao_funcional: "ATIVO",
  atividade: "REGÊNCIA",
  data_retorno_afastamento: null,
  tipo_vaga_ocupada: "VAGA_PRECÁRIA",
  realocado: false,
  lotacao_codigo_eol: "326236",
  lotacao_tipo_ue: "EMEI",
  lotacao_dre: "DRE Butantã",
  lotacao_nome_ue: "EMEI Rio Pequeno",
  tipo_lotacao: "PRECÁRIA",
  exercicio_codigo_eol: "019480",
  exercicio_tipo_ue: "EMEI",
  exercicio_dre: "DRE Itaquera",
  exercicio_nome_ue: "EMEI Parque do Carmo",
  readaptacao_tipo_laudo: "TEMPORÁRIO",
  readaptacao_atividade: "DOCENTE",
  classificacao_geral: "14",
  classificacao_nna: "2",
  classificacao_pcd: "",
  data_convocacao: "2023-02-14",
  data_escolha: "2023-03-14",
  data_nomeacao: "2023-04-14",
  data_encerramento_vinculo: null,
  liminar: true,
  remocao: false,
  atualizado_em: "2026-12-18T16:58:05.266445-03:00",
};

export const servidorRelatorioAtivoDois: ServidorAtivo = {
  ...servidorRelatorioAtivo,
  uuid: "2",
  nome: "Maria Oliveira Costa",
  registro_funcional: "134398",
  cpf: "874.321.973-00",
  lotacao_dre: "DRE Itaquera",
  lotacao_codigo_eol: "400689",
  lotacao_nome_ue: "EMEF José Bonifácio",
  liminar: false,
  tipo_vaga_ocupada: "VAGA_DEFINITIVA",
  readaptacao_tipo_laudo: "TRABALHO",
  readaptacao_atividade: "APOIO_À_EQUIPE_GESTORA",
};

export const servidorRelatorioVacanciado: ServidorAtivo = {
  ...servidorRelatorioAtivo,
  uuid: "3",
  nome: "Ana Paula Vacancia",
  registro_funcional: "134404",
  cpf: "127.704.924-62",
  data_encerramento_vinculo: "2025-06-15",
};

function corresponde(
  servidor: ServidorAtivo,
  params: Record<string, unknown>,
): boolean {
  if (
    params.nome &&
    !servidor.nome.toLowerCase().includes(String(params.nome).toLowerCase())
  ) {
    return false;
  }
  if (
    params.registro_funcional &&
    servidor.registro_funcional !== String(params.registro_funcional)
  ) {
    return false;
  }
  if (params.cpf && servidor.cpf !== String(params.cpf)) return false;
  if (
    params.lotacao_dre &&
    servidor.lotacao_dre !== String(params.lotacao_dre)
  ) {
    return false;
  }
  if (
    params.lotacao_codigo_eol &&
    servidor.lotacao_codigo_eol !== String(params.lotacao_codigo_eol)
  ) {
    return false;
  }
  if (
    params.codigo_cargo &&
    servidor.codigo_cargo !== String(params.codigo_cargo)
  ) {
    return false;
  }
  if (
    params.readaptacao_tipo_laudo &&
    servidor.readaptacao_tipo_laudo !== String(params.readaptacao_tipo_laudo)
  ) {
    return false;
  }
  if (
    params.readaptacao_atividade &&
    servidor.readaptacao_atividade !== String(params.readaptacao_atividade)
  ) {
    return false;
  }
  if (
    params.tipo_vaga_ocupada &&
    servidor.tipo_vaga_ocupada !== String(params.tipo_vaga_ocupada)
  ) {
    return false;
  }
  if (
    params.liminar !== undefined &&
    servidor.liminar !== params.liminar &&
    String(servidor.liminar) !== String(params.liminar)
  ) {
    return false;
  }
  return true;
}

export function simularRelatorioServidoresNoHttp(opcoes?: {
  ativos?: ServidorAtivo[];
  vacanciados?: ServidorAtivo[];
  falharListagem?: boolean;
  falharDetalhe?: boolean;
  detalheNaoEncontrado?: boolean;
}): void {
  const httpMock = jest.mocked(http);
  const ativos = opcoes?.ativos ?? [
    servidorRelatorioAtivo,
    servidorRelatorioAtivoDois,
  ];
  const vacanciados = opcoes?.vacanciados ?? [servidorRelatorioVacanciado];

  httpMock.get.mockImplementation(async (url, config) => {
    const caminho = String(url);
    const detalhe = caminho.match(/\/servidores\/([^/]+)\/$/);

    if (detalhe) {
      if (opcoes?.detalheNaoEncontrado) {
        const erro = Object.assign(new Error("not found"), {
          isAxiosError: true,
          response: { status: 404, data: {} },
        });
        throw erro;
      }
      if (opcoes?.falharDetalhe) {
        throw new Error("falha detalhe");
      }
      const rf = decodeURIComponent(detalhe[1]);
      const encontrado = [...ativos, ...vacanciados].find(
        (servidor) => servidor.registro_funcional === rf,
      );
      return { data: encontrado ?? ativos[0] };
    }

    if (opcoes?.falharListagem) {
      throw new Error("falha listagem");
    }

    const params = (config?.params ?? {}) as Record<string, unknown>;
    const origem = params.status === "VACANCIADO" ? vacanciados : ativos;
    const filtrados = origem.filter((servidor) =>
      corresponde(servidor, params),
    );
    const pagina = Number(params.page ?? 1);
    const tamanho = Number(params.page_size ?? (filtrados.length || 20));
    const inicio = (pagina - 1) * tamanho;
    const results = tamanho
      ? filtrados.slice(inicio, inicio + tamanho)
      : filtrados;
    const next =
      inicio + results.length < filtrados.length ? `?page=${pagina + 1}` : null;

    return {
      data: {
        count: filtrados.length,
        next,
        previous: pagina > 1 ? `?page=${pagina - 1}` : null,
        results,
      },
    };
  });
}
