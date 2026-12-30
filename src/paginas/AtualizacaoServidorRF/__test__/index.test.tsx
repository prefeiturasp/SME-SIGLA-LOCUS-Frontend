import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes } from "react-router-dom";
import { LayoutBase } from "@/componentes/layout/LayoutBase";
import {
  CAMINHOS,
  caminhoAtualizacaoRegistroFuncional,
} from "@/rotas/caminhos";
import {
  obterHistoricoAtualizacoes,
  obterOpcoesServidor,
  obterServidorAtivo,
} from "@/servicos/recursos/servidores";
import { OPCOES_SERVIDOR } from "@/testes/mockOpcoesServidor";
import { ComProvedores } from "@/testes/renderizarComTema";
import { AtualizacaoServidorRF } from "../index";

jest.mock("@/servicos/recursos/servidores", () => {
  const real = jest.requireActual("@/servicos/recursos/servidores");
  return {
    ...real,
    obterServidorAtivo: jest.fn(),
    obterOpcoesServidor: jest.fn(),
    obterHistoricoAtualizacoes: jest.fn(),
  };
});

const obterMock = jest.mocked(obterServidorAtivo);
const obterOpcoesMock = jest.mocked(obterOpcoesServidor);
const obterHistoricoMock = jest.mocked(obterHistoricoAtualizacoes);

const HISTORICO_API = [
  {
    uuid: "a1",
    motivo: "Realocação",
    data_documento: "2026-03-15",
    documento: "Portaria nº 184/2026",
  },
];

const SERVIDOR_API = {
  nome: "Gabriel Nascimento Arantes",
  registro_funcional: "1234567",
  cpf: "12345678910",
  cl: "01",
  vinculo: "01",
  cargo_atual: "Professor de Educação Infantil e Ensino Fundamental I",
  codigo_cargo: "1234",
  situacao_funcional: "ATIVO",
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
  data_encerramento_vinculo: null,
  liminar: false,
  remocao: false,
};

function renderNaCasca(rf = "1234567") {
  return render(
    <ComProvedores rota={caminhoAtualizacaoRegistroFuncional(rf)}>
      <Routes>
        <Route element={<LayoutBase />}>
          <Route
            path={CAMINHOS.cadastroAtualizacaoRegistroFuncional}
            element={<AtualizacaoServidorRF />}
          />
        </Route>
      </Routes>
    </ComProvedores>,
  );
}

describe("AtualizacaoServidorRF", () => {
  beforeEach(() => {
    obterMock.mockReturnValue({
      response: Promise.resolve(SERVIDOR_API),
      abort: jest.fn(),
    });
    obterOpcoesMock.mockResolvedValue(OPCOES_SERVIDOR);
    obterHistoricoMock.mockReturnValue({
      response: Promise.resolve(HISTORICO_API),
      abort: jest.fn(),
    });
  });

  afterEach(() => {
    obterMock.mockReset();
    obterOpcoesMock.mockReset();
    obterHistoricoMock.mockReset();
  });

  it("renderiza o cadastro dentro do layout", async () => {
    renderNaCasca();

    expect(
      await screen.findByText("Gabriel Nascimento Arantes"),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("heading", {
        name: "Atualização por registro funcional (RF)",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Consulte ou atualize os dados funcionais de uma pessoa servidora.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Voltar" })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Nova atualização" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Histórico de atualizações" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Salvar" })).toBeDisabled();

    expect(screen.getByText("Gabriel Nascimento Arantes")).toBeInTheDocument();
    expect(screen.getByText("Ativo")).toBeInTheDocument();
    expect(
      screen.getByText("Cadastro funcional individual"),
    ).toBeInTheDocument();
    expect(screen.getByText("123.456.7")).toBeInTheDocument();
    expect(screen.getByText("123.456.789-10")).toBeInTheDocument();
    expect(
      screen.getByText("Professor de Educação Infantil e Ensino Fundamental I"),
    ).toBeInTheDocument();
    expect(screen.getByText("1234")).toBeInTheDocument();

    expect(
      screen.getByRole("heading", { name: "Informações do cadastro" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Dados funcionais")).toBeInTheDocument();
    expect(screen.getByText("Atividade")).toBeInTheDocument();
    expect(screen.getByText("Lotação e exercício")).toBeInTheDocument();
    expect(screen.getByText("Dados do concurso")).toBeInTheDocument();
    expect(screen.getByText("Informações adicionais")).toBeInTheDocument();
    expect(screen.getByText("Readaptação funcional")).toBeInTheDocument();
    expect(screen.getByText("Encerramento do vínculo")).toBeInTheDocument();

    const breadcrumb = document.querySelector(".ant-breadcrumb") as HTMLElement;
    expect(within(breadcrumb).getByText("Início")).toBeInTheDocument();
    expect(within(breadcrumb).getByText("Cadastro")).toBeInTheDocument();
    expect(within(breadcrumb).getByText("Atualização")).toBeInTheDocument();
    expect(
      within(breadcrumb).getByText("Por registro funcional (RF)"),
    ).toBeInTheDocument();
  });

  it("abre e fecha o painel de historico de atualizacoes", async () => {
    renderNaCasca();

    expect(
      await screen.findByText("Gabriel Nascimento Arantes"),
    ).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(obterHistoricoMock).not.toHaveBeenCalled();

    await userEvent.click(
      screen.getByRole("button", { name: "Histórico de atualizações" }),
    );

    const painel = await screen.findByRole("dialog");
    expect(
      within(painel).getByText("Histórico de atualizações"),
    ).toBeInTheDocument();
    expect(
      within(painel).getByText(
        "Consulte os motivos e as datas das atualizações realizadas no cadastro.",
      ),
    ).toBeInTheDocument();
    expect(await within(painel).findByText("Realocação")).toBeInTheDocument();
    expect(within(painel).getByText("15/03/2026")).toBeInTheDocument();
    expect(obterHistoricoMock).toHaveBeenCalledWith("1234567");
    expect(document.querySelector(".ant-drawer-open")).toBeInTheDocument();

    const rodape = document.querySelector(".ant-drawer-footer") as HTMLElement;
    await userEvent.click(
      within(rodape).getByRole("button", { name: "Fechar" }),
    );

    await waitFor(() =>
      expect(
        document.querySelector(".ant-drawer-open"),
      ).not.toBeInTheDocument(),
    );
  });

  it("abre cada secao dentro da pagina", async () => {
    renderNaCasca();

    expect(
      await screen.findByText("Gabriel Nascimento Arantes"),
    ).toBeInTheDocument();

    const abrir = async (nome: RegExp) => {
      const secao = screen.getByRole("button", { name: nome });
      await userEvent.click(secao);
      expect(secao).toHaveAttribute("aria-expanded", "true");
      return secao.closest(".ant-collapse-item") as HTMLElement;
    };

    const funcionais = await abrir(/Dados funcionais/);
    expect(within(funcionais).getByLabelText("CL")).toHaveValue("01");
    expect(
      within(funcionais).getByRole("combobox", {
        name: "Situação funcional do cargo base",
      }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    const atividade = await abrir(/Atividade atual/);
    expect(within(atividade).getByText("Vaga definitiva")).toBeInTheDocument();
    expect(
      within(atividade).getByLabelText("Data de retorno do afastamento"),
    ).toHaveAttribute("placeholder", "00/00/0000");
    expect(
      within(atividade).getByRole("switch", { name: "Realocado" }),
    ).not.toBeChecked();

    const lotacao = await abrir(/Lotação e exercício/);
    expect(within(lotacao).getByLabelText("Código EOL")).toHaveValue(
      "123.456.7",
    );
    expect(within(lotacao).getByLabelText("Tipo")).toHaveValue("EMEF");
    expect(
      within(lotacao).getByLabelText("Diretoria Regional de Educação"),
    ).toHaveValue("DRE Butantã");
    expect(within(lotacao).getByText("Definitiva")).toBeInTheDocument();

    const concurso = await abrir(/Dados do concurso/);
    expect(within(concurso).getByLabelText("Classificação geral")).toHaveValue(
      "142",
    );
    expect(
      within(concurso).getByLabelText("Classificação NNA"),
    ).toHaveAttribute("placeholder", "Exemplo: 100");
    expect(within(concurso).getByLabelText("Data da convocação")).toHaveValue(
      "12/02/2021",
    );
    expect(within(concurso).getByLabelText("Data da escolha")).toHaveValue(
      "22/02/2021",
    );
    expect(within(concurso).getByLabelText("Data da nomeação")).toHaveValue(
      "08/03/2021",
    );

    const adicionais = await abrir(/Informações adicionais/);
    expect(
      within(adicionais).getByText(
        "Indique se há liminar relacionada ao cadastro.",
      ),
    ).toBeInTheDocument();
    expect(
      within(adicionais).getByRole("switch", { name: "Liminar" }),
    ).not.toBeChecked();

    const readaptacao = await abrir(/Readaptação funcional/);
    expect(within(readaptacao).getAllByText("Selecione")).toHaveLength(2);

    const encerramento = await abrir(/Encerramento do vínculo/);
    expect(
      within(encerramento).getByLabelText("Data da escolha"),
    ).toHaveAttribute("placeholder", "00/00/0000");
    expect(
      within(encerramento).getByText(
        "Ao informar a data, esta pessoa aparecerá somente em Vacância.",
      ),
    ).toBeInTheDocument();
  });

  it("lista no select as opcoes vindas do backend", async () => {
    renderNaCasca();

    await userEvent.click(
      await screen.findByRole("button", { name: /Atividade atual/ }),
    );
    await userEvent.click(screen.getByRole("combobox", { name: "Atividade" }));

    expect(await screen.findByTitle("POED")).toBeInTheDocument();
    expect(obterOpcoesMock).toHaveBeenCalledTimes(1);
  });

  it("permite tentar novamente quando as opcoes falham", async () => {
    obterOpcoesMock.mockRejectedValueOnce(new Error("offline"));
    renderNaCasca();

    await userEvent.click(
      await screen.findByRole("button", { name: "Tentar novamente" }),
    );

    expect(
      await screen.findByRole("button", { name: /Dados funcionais/ }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Tentar novamente" }),
    ).not.toBeInTheDocument();
  });

  it("habilita salvar somente depois de alterar o cadastro", async () => {
    renderNaCasca();

    expect(
      await screen.findByText("Gabriel Nascimento Arantes"),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Salvar" })).toBeDisabled();

    await userEvent.click(
      screen.getByRole("button", { name: /Informações adicionais/ }),
    );
    await userEvent.click(screen.getByRole("switch", { name: "Liminar" }));

    expect(screen.getByRole("button", { name: "Salvar" })).toBeEnabled();
  });
});
