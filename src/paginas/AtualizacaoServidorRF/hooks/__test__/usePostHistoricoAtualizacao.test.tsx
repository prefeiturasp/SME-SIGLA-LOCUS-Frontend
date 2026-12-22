import type { ReactNode } from "react";
import { act, renderHook, waitFor } from "@testing-library/react";
import { criarHistoricoAtualizacao } from "@/servicos/recursos/servidores";
import { ComProvedores } from "@/testes/renderizarComTema";
import { usePostHistoricoAtualizacao } from "../usePostHistoricoAtualizacao";

jest.mock("@/servicos/recursos/servidores", () => {
  const real = jest.requireActual("@/servicos/recursos/servidores");
  return { ...real, criarHistoricoAtualizacao: jest.fn() };
});

const criarMock = jest.mocked(criarHistoricoAtualizacao);

function envolver({ children }: { children: ReactNode }) {
  return <ComProvedores>{children}</ComProvedores>;
}

const PAYLOAD = {
  motivo: "Falecimento",
  data_documento: "2026-03-15",
  documento: "Portaria nº 1/2026",
};

describe("usePostHistoricoAtualizacao", () => {
  afterEach(() => criarMock.mockReset());

  it("envia o POST do historico pelo RF", async () => {
    criarMock.mockReturnValue({
      response: Promise.resolve({
        uuid: "hist-1",
        motivo: PAYLOAD.motivo,
        data_documento: PAYLOAD.data_documento,
        documento: PAYLOAD.documento,
      }),
      abort: jest.fn(),
    });

    const { result } = renderHook(
      () => usePostHistoricoAtualizacao("1234567"),
      { wrapper: envolver },
    );

    await act(async () => {
      await result.current.mutateAsync(PAYLOAD);
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(criarMock).toHaveBeenCalledWith("1234567", PAYLOAD);
  });
});
