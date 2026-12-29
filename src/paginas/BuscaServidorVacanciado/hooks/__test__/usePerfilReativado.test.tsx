import type { ReactNode } from "react";
import { act, renderHook, screen, waitFor } from "@testing-library/react";
import {
  Route,
  Routes,
  useLocation,
  type InitialEntry,
} from "react-router-dom";
import { CAMINHOS } from "@/rotas/caminhos";
import { ComProvedores } from "@/testes/renderizarComTema";
import { usePerfilReativado } from "../usePerfilReativado";

const RF = "1234567";

function Sonda() {
  const { pathname, search, hash, state } = useLocation();

  return <p>{`${pathname}${search}${hash} ${JSON.stringify(state)}`}</p>;
}

function montarHook(entrada: InitialEntry) {
  const { result } = renderHook(() => usePerfilReativado(), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <ComProvedores rota={entrada}>
        <Routes>
          <Route
            path={CAMINHOS.cadastroAtualizacaoRF}
            element={
              <>
                {children}
                <Sonda />
              </>
            }
          />
        </Routes>
      </ComProvedores>
    ),
  });
  return result;
}

function entradaComRfReativado(): InitialEntry {
  return {
    pathname: CAMINHOS.cadastroAtualizacaoRF,
    search: "?status=1",
    hash: "#topo",
    state: { rfReativado: RF },
  };
}

describe("usePerfilReativado", () => {
  it("fica fechado sem RF reativado na navegacao", () => {
    const result = montarHook(CAMINHOS.cadastroAtualizacaoRF);

    expect(result.current.aberto).toBe(false);
  });

  it("abre e limpa o estado da navegacao mantendo busca e ancora", async () => {
    const result = montarHook(entradaComRfReativado());

    expect(result.current.aberto).toBe(true);
    await waitFor(() =>
      expect(
        screen.getByText(
          `${CAMINHOS.cadastroAtualizacaoRF}?status=1#topo null`,
        ),
      ).toBeInTheDocument(),
    );
    expect(result.current.aberto).toBe(true);
  });

  it("fecha sem sair da busca de servidor ativo", () => {
    const result = montarHook(entradaComRfReativado());

    act(() => result.current.fechar());

    expect(result.current.aberto).toBe(false);
  });

  it("fecha o modal ao pesquisar por RF sem preencher o campo", () => {
    const result = montarHook(entradaComRfReativado());

    act(() => result.current.pesquisarPorRF());

    expect(result.current.aberto).toBe(false);
  });
});
