import type { ReactNode } from "react";
import { act, renderHook, screen, waitFor } from "@testing-library/react";
import {
  Route,
  Routes,
  useLocation,
  useNavigationType,
} from "react-router-dom";
import { CAMINHOS, caminhoAtualizacaoVacanciaServidor } from "@/rotas/caminhos";
import { reativarServidor } from "@/servicos/recursos/servidores";
import { ComProvedores } from "@/testes/renderizarComTema";
import { useReativarPerfil } from "../useReativarPerfil";

jest.mock("@/servicos/recursos/servidores", () => {
  const real = jest.requireActual("@/servicos/recursos/servidores");
  return { ...real, reativarServidor: jest.fn() };
});

const reativarMock = jest.mocked(reativarServidor);

const RF_EXISTENTE = "1234567";
const RF_INEXISTENTE = "0000000";

function DestinoBusca() {
  const { state } = useLocation();
  const tipoNavegacao = useNavigationType();

  return <p>{`${tipoNavegacao} ${JSON.stringify(state)}`}</p>;
}

function montarHook(rf = RF_EXISTENTE) {
  const { result } = renderHook(() => useReativarPerfil(rf), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <ComProvedores rota={caminhoAtualizacaoVacanciaServidor(rf)}>
        <Routes>
          <Route
            path={CAMINHOS.cadastroAtualizacaoVacanciaServidor}
            element={children}
          />
          <Route
            path={CAMINHOS.cadastroAtualizacaoRF}
            element={<DestinoBusca />}
          />
        </Routes>
      </ComProvedores>
    ),
  });
  return result;
}

const SERVIDOR_REATIVADO = {
  nome: "Maria",
  registro_funcional: RF_EXISTENTE,
  cpf: "12345678901",
  cl: "",
  vinculo: "",
  cargo_atual: "",
  codigo_cargo: "",
  situacao_funcional: "",
  atividade: "",
  data_retorno_afastamento: null,
  tipo_vaga_ocupada: "",
  realocado: false,
  lotacao_codigo_eol: "",
  lotacao_tipo_ue: "",
  lotacao_dre: "",
  lotacao_nome_ue: "",
  tipo_lotacao: "",
  exercicio_codigo_eol: "",
  exercicio_tipo_ue: "",
  exercicio_dre: "",
  exercicio_nome_ue: "",
  readaptacao_tipo_laudo: "",
  readaptacao_atividade: "",
  classificacao_geral: "",
  classificacao_nna: "",
  classificacao_pcd: "",
  data_convocacao: null,
  data_escolha: null,
  data_nomeacao: null,
  data_encerramento_vinculo: null,
  liminar: false,
  remocao: false,
};

describe("useReativarPerfil", () => {
  beforeEach(() => {
    reativarMock.mockReturnValue({
      response: Promise.resolve(SERVIDOR_REATIVADO),
      abort: jest.fn(),
    });
  });

  afterEach(() => reativarMock.mockReset());

  it("abre e fecha o modal de confirmacao", () => {
    const result = montarHook();

    act(() => result.current.abrirModal());
    expect(result.current.modalAberto).toBe(true);

    act(() => result.current.fecharModal());
    expect(result.current.modalAberto).toBe(false);
  });

  it("reativa e substitui a ficha pela busca com o RF reativado", async () => {
    const result = montarHook();

    act(() => result.current.abrirModal());
    await act(async () => {
      await result.current.confirmarReativacao();
    });

    expect(reativarMock).toHaveBeenCalledWith(RF_EXISTENTE);
    expect(
      screen.getByText(`REPLACE {"rfReativado":"${RF_EXISTENTE}"}`),
    ).toBeInTheDocument();
  });

  it("mantem o modal aberto e avisa quando a reativacao falha", async () => {
    reativarMock.mockReturnValue({
      response: Promise.reject(new Error("falha")),
      abort: jest.fn(),
    });
    const result = montarHook(RF_INEXISTENTE);

    act(() => result.current.abrirModal());
    await act(async () => {
      await result.current.confirmarReativacao();
    });

    expect(result.current.modalAberto).toBe(true);
    expect(result.current.reativando).toBe(false);
    expect(
      await screen.findByText(
        "Não conseguimos reativar o perfil. Por favor, tente novamente!",
      ),
    ).toBeInTheDocument();
  });

  it("ignora o fechamento enquanto a reativacao esta em andamento", async () => {
    reativarMock.mockReturnValue({
      response: new Promise(() => {}),
      abort: () => {},
    });
    const result = montarHook();

    act(() => result.current.abrirModal());
    act(() => {
      void result.current.confirmarReativacao();
    });
    await waitFor(() => expect(result.current.reativando).toBe(true));

    act(() => result.current.fecharModal());

    expect(result.current.modalAberto).toBe(true);
  });
});
