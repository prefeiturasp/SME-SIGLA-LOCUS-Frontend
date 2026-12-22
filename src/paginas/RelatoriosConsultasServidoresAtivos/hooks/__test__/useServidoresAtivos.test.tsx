import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { http } from "@/servicos/http";
import { ComProvedores } from "@/testes/renderizarComTema";
import { simularRelatorioServidoresNoHttp } from "@/testes/mockRelatorioServidores";
import { useServidoresAtivos } from "../useServidoresAtivos";

function wrapper({ children }: { children: ReactNode }) {
  return <ComProvedores>{children}</ComProvedores>;
}

describe("useServidoresAtivos", () => {
  beforeEach(() => {
    jest.mocked(http).get.mockClear();
    simularRelatorioServidoresNoHttp();
  });

  it("expoe as opcoes de filtro sem buscar servidores", () => {
    const { result } = renderHook(() => useServidoresAtivos(), { wrapper });

    expect(result.current.buscaRealizada).toBe(false);
    expect(result.current.servidores).toHaveLength(0);
    expect(result.current.opcoesDre.map((opcao) => opcao.value)).toContain(
      "DRE Butantã",
    );
    expect(result.current.opcoesCargo).toEqual([
      {
        value: "1001",
        label: "1001 - PROFESSOR DE EDUCACAO INFANTIL",
      },
    ]);
    expect(jest.mocked(http).get).not.toHaveBeenCalled();
  });

  it("busca servidores no BFF e limpa ao resetar", async () => {
    const { result } = renderHook(() => useServidoresAtivos(), { wrapper });

    act(() => {
      result.current.buscarServidores({ nome: "Maria" });
    });

    await waitFor(() => expect(result.current.servidores).toHaveLength(2));
    expect(result.current.buscaRealizada).toBe(true);
    expect(result.current.totalServidores).toBe(2);

    act(() => {
      result.current.limparFiltros();
    });

    await waitFor(() => expect(result.current.buscaRealizada).toBe(false));
    expect(result.current.servidores).toHaveLength(0);
  });

  it("retorna lista vazia quando nenhum servidor corresponde", async () => {
    const { result } = renderHook(() => useServidoresAtivos(), { wrapper });

    act(() => {
      result.current.buscarServidores({ nome: "Nome Que Nao Existe" });
    });

    await waitFor(() => expect(result.current.buscaRealizada).toBe(true));
    await waitFor(() => expect(result.current.carregando).toBe(false));
    expect(result.current.servidores).toHaveLength(0);
  });

  it("carrega o detalhe do servidor ao abrir o painel", async () => {
    const { result } = renderHook(() => useServidoresAtivos(), { wrapper });

    act(() => {
      result.current.buscarServidores({ nome: "Maria" });
    });
    await waitFor(() => expect(result.current.servidores).toHaveLength(2));

    act(() => {
      result.current.abrirPainelDetalhes(result.current.servidores[1]);
    });

    await waitFor(() => expect(result.current.detalhes.length).toBe(8));
    expect(result.current.painelDetalhesAberto).toBe(true);
    expect(result.current.detalhes[0].campos).toEqual([
      { rotulo: "Nome completo", valor: "Maria Oliveira Costa" },
      { rotulo: "R.F", valor: "134398" },
      { rotulo: "CPF", valor: "874.321.973-00" },
    ]);
  });
});
