import type { ReactNode } from "react";
import { act, renderHook, screen, waitFor } from "@testing-library/react";
import dayjs from "dayjs";
import { Route, Routes } from "react-router-dom";
import { CAMINHOS, caminhoAtualizacaoRegistroFuncional } from "@/rotas/caminhos";
import { criarHistoricoAtualizacao } from "@/servicos/recursos/servidores";
import { ComProvedores } from "@/testes/renderizarComTema";
import { useRegistrarAtualizacao } from "../useRegistrarAtualizacao";

jest.mock("@/servicos/recursos/servidores", () => {
  const real = jest.requireActual("@/servicos/recursos/servidores");
  return { ...real, criarHistoricoAtualizacao: jest.fn() };
});

const criarMock = jest.mocked(criarHistoricoAtualizacao);
const RF = "1234567";

function envolver({ children }: { children: ReactNode }) {
  return (
    <ComProvedores rota={caminhoAtualizacaoRegistroFuncional(RF)}>
      <Routes>
        <Route
          path={CAMINHOS.cadastroAtualizacaoRegistroFuncional}
          element={children}
        />
      </Routes>
    </ComProvedores>
  );
}

describe("useRegistrarAtualizacao", () => {
  afterEach(() => criarMock.mockReset());

  it("nao envia o POST quando motivo e data faltam", () => {
    const { result } = renderHook(() => useRegistrarAtualizacao(), {
      wrapper: envolver,
    });

    act(() => result.current.abrir());
    act(() => result.current.registrar());

    expect(result.current.erroMotivo).toBe("Campo obrigatório");
    expect(result.current.erroDataDocumento).toBe("Campo obrigatório");
    expect(criarMock).not.toHaveBeenCalled();
  });

  it("envia o POST ao registrar com motivo e data", async () => {
    criarMock.mockReturnValue({
      response: Promise.resolve({
        uuid: "hist-1",
        motivo: "Falecimento",
        data_documento: "2026-03-15",
        documento: "Portaria nº 1/2026",
      }),
      abort: jest.fn(),
    });

    const { result } = renderHook(() => useRegistrarAtualizacao(), {
      wrapper: envolver,
    });

    act(() => result.current.abrir());
    act(() => result.current.alterarMotivo("Falecimento"));
    act(() => result.current.alterarDataDocumento(dayjs("2026-03-15")));
    act(() => result.current.alterarDocumento("Portaria nº 1/2026"));
    act(() => result.current.registrar());

    await waitFor(() => expect(result.current.aberto).toBe(false));
    expect(criarMock).toHaveBeenCalledWith(RF, {
      motivo: "Falecimento",
      data_documento: "2026-03-15",
      documento: "Portaria nº 1/2026",
    });
    expect(
      await screen.findByText("A atualização foi registrada."),
    ).toBeInTheDocument();
  });

  it("mantem o painel aberto quando o POST falha", async () => {
    criarMock.mockReturnValue({
      response: Promise.reject(new Error("falha")),
      abort: jest.fn(),
    });

    const { result } = renderHook(() => useRegistrarAtualizacao(), {
      wrapper: envolver,
    });

    act(() => result.current.abrir());
    act(() => result.current.alterarMotivo("Falecimento"));
    act(() => result.current.alterarDataDocumento(dayjs("2026-03-15")));
    act(() => result.current.registrar());

    expect(
      await screen.findByText(
        "Não conseguimos registrar a atualização. Por favor, tente novamente!",
      ),
    ).toBeInTheDocument();
    expect(result.current.aberto).toBe(true);
  });

  it("descarta o formulario ao fechar", () => {
    const { result } = renderHook(() => useRegistrarAtualizacao(), {
      wrapper: envolver,
    });

    act(() => result.current.abrir());
    act(() => result.current.alterarDocumento("Portaria nº 1/2026"));
    act(() => result.current.fechar());
    act(() => result.current.abrir());

    expect(result.current.documento).toBe("");
    expect(result.current.aberto).toBe(true);
  });
});
