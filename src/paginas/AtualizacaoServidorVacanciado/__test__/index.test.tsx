import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Outlet, Route, Routes, useLocation } from "react-router-dom";
import { BuscaServidorRF } from "@/paginas/BuscaServidorRF";
import { CAMINHOS, caminhoAtualizacaoVacanciaServidor } from "@/rotas/caminhos";
import {
  obterServidorAtivo,
  reativarServidor,
} from "@/servicos/recursos/servidores";
import { ComProvedores } from "@/testes/renderizarComTema";
import { AtualizacaoServidorVacanciado } from "../index";

jest.mock("@/servicos/recursos/servidores", () => {
  const real = jest.requireActual("@/servicos/recursos/servidores");
  return {
    ...real,
    obterServidorAtivo: jest.fn(),
    reativarServidor: jest.fn(),
  };
});

const obterMock = jest.mocked(obterServidorAtivo);
const reativarMock = jest.mocked(reativarServidor);

const SERVIDOR_API = {
  nome: "Gabriel Nascimento Arantes",
  registro_funcional: "1234567",
  cpf: "12345678910",
  cl: "01",
  vinculo: "01",
  cargo_atual: "Professor de Educação Infantil e Ensino Fundamental I",
  codigo_cargo: "1234",
  situacao_funcional: "ENCERRADO",
  atividade: "REGÊNCIA",
  data_retorno_afastamento: null,
  tipo_vaga_ocupada: "VAGA_DEFINITIVA",
  realocado: false,
  lotacao_codigo_eol: "123.456.7",
  lotacao_tipo_ue: "EMEF",
  lotacao_dre: "DRE Butantã",
  lotacao_nome_ue: "EMEF Alípio Correa Neto, Prof.",
  tipo_lotacao: "DEFINITIVA",
  exercicio_codigo_eol: "123.456.7",
  exercicio_tipo_ue: "EMEF",
  exercicio_dre: "DRE Butantã",
  exercicio_nome_ue: "EMEF Alípio Correa Neto, Prof.",
  readaptacao_tipo_laudo: "",
  readaptacao_atividade: "",
  classificacao_geral: "142",
  classificacao_nna: "",
  classificacao_pcd: "",
  data_convocacao: "2021-02-12",
  data_escolha: "2021-02-22",
  data_nomeacao: "2021-03-08",
  data_encerramento_vinculo: "2021-04-01",
  liminar: false,
  remocao: false,
};

const RF_GABRIEL = "1234567";
const RF_INEXISTENTE = "0000000";

function Casca() {
  const { pathname } = useLocation();

  return (
    <>
      <p>{pathname}</p>
      <Outlet />
    </>
  );
}

function renderNaFicha(rf = RF_GABRIEL) {
  return render(
    <ComProvedores rota={caminhoAtualizacaoVacanciaServidor(rf)}>
      <Routes>
        <Route element={<Casca />}>
          <Route
            path={CAMINHOS.cadastroAtualizacaoVacanciaServidor}
            element={<AtualizacaoServidorVacanciado />}
          />
          <Route
            path={CAMINHOS.cadastroAtualizacaoRF}
            element={<BuscaServidorRF />}
          />
        </Route>
      </Routes>
    </ComProvedores>,
  );
}

async function abrirConfirmacao(rf = RF_GABRIEL): Promise<HTMLElement> {
  renderNaFicha(rf);

  await screen.findByText("Gabriel Nascimento Arantes");
  await userEvent.click(
    screen.getByRole("button", { name: "Reativar perfil" }),
  );

  return screen.findByRole("dialog", { name: "Reativar perfil" });
}

async function confirmarReativacao(confirmacao: HTMLElement) {
  await userEvent.click(
    within(confirmacao).getByRole("button", { name: "Reativar perfil" }),
  );
}

describe("AtualizacaoServidorVacanciado", () => {
  beforeEach(() => {
    obterMock.mockReturnValue({
      response: Promise.resolve(SERVIDOR_API),
      abort: jest.fn(),
    });
    reativarMock.mockReturnValue({
      response: Promise.resolve(SERVIDOR_API),
      abort: jest.fn(),
    });
  });

  afterEach(() => {
    obterMock.mockReset();
    reativarMock.mockReset();
  });

  it("mostra a data da vacancia a partir do encerramento do vinculo", async () => {
    renderNaFicha();

    expect(
      await screen.findByText("Gabriel Nascimento Arantes"),
    ).toBeInTheDocument();
    expect(screen.getByText("Data da vacância")).toBeInTheDocument();
    expect(screen.getByText("01/04/2021")).toBeInTheDocument();
  });

  it("abre a confirmacao de reativacao e cancela sem sair da ficha", async () => {
    const confirmacao = await abrirConfirmacao();

    expect(
      within(confirmacao).getByText(
        "Este perfil está inativo por motivo de vacância. Ao reativar, o servidor será contabilizado entre os lotados da unidade educacional. Deseja reativar o perfil?",
      ),
    ).toBeInTheDocument();

    await userEvent.click(
      within(confirmacao).getByRole("button", { name: "Cancelar" }),
    );

    await waitFor(() =>
      expect(
        screen.queryByRole("dialog", { name: "Reativar perfil" }),
      ).not.toBeInTheDocument(),
    );
    expect(
      screen.getByText(caminhoAtualizacaoVacanciaServidor(RF_GABRIEL)),
    ).toBeInTheDocument();
  });

  it("reativa o perfil e mostra o sucesso na busca de servidor ativo", async () => {
    await confirmarReativacao(await abrirConfirmacao());

    expect(
      await screen.findByRole("dialog", { name: "Perfil reativado!" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(CAMINHOS.cadastroAtualizacaoRF),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("dialog", { name: "Reativar perfil" }),
    ).not.toBeInTheDocument();
  });

  it("mantem a confirmacao aberta quando a reativacao falha", async () => {
    reativarMock.mockReturnValue({
      response: Promise.reject(new Error("falha")),
      abort: jest.fn(),
    });
    await confirmarReativacao(await abrirConfirmacao(RF_INEXISTENTE));

    expect(
      await screen.findByText(
        "Não conseguimos reativar o perfil. Por favor, tente novamente!",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("dialog", { name: "Reativar perfil" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(caminhoAtualizacaoVacanciaServidor(RF_INEXISTENTE)),
    ).toBeInTheDocument();
  });
});
