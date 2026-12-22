import type { ReactNode } from "react";
import { renderHook, waitFor } from "@testing-library/react";
import { obterHistoricoAtualizacoes } from "@/servicos/recursos/servidores";
import { ComProvedores } from "@/testes/renderizarComTema";
import { useGetHistoricoAtualizacoes } from "../useGetHistoricoAtualizacoes";

jest.mock("@/servicos/recursos/servidores", () => {
  const real = jest.requireActual("@/servicos/recursos/servidores");
  return { ...real, obterHistoricoAtualizacoes: jest.fn() };
});

const obterMock = jest.mocked(obterHistoricoAtualizacoes);

function envolver({ children }: { children: ReactNode }) {
  return <ComProvedores>{children}</ComProvedores>;
}

describe("useGetHistoricoAtualizacoes", () => {
  afterEach(() => obterMock.mockReset());

  it("nao consulta enquanto o painel esta fechado", () => {
    renderHook(() => useGetHistoricoAtualizacoes("1234567", false), {
      wrapper: envolver,
    });

    expect(obterMock).not.toHaveBeenCalled();
  });

  it("consulta o historico quando o painel abre", async () => {
    obterMock.mockReturnValue({
      response: Promise.resolve([
        {
          uuid: "hist-1",
          motivo: "Realocação",
          data_documento: "2026-03-15",
          documento: "Portaria nº 184/2026",
        },
      ]),
      abort: jest.fn(),
    });

    const { result } = renderHook(
      () => useGetHistoricoAtualizacoes("1234567", true),
      { wrapper: envolver },
    );

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(obterMock).toHaveBeenCalledWith("1234567");
    expect(result.current.data?.[0]?.motivo).toBe("Realocação");
  });
});
