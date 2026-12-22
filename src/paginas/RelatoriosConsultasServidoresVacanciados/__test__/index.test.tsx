import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes } from "react-router-dom";
import { LayoutBase } from "@/componentes/layout/LayoutBase";
import {
  CHAVES_COLUNAS_PADRAO,
  COLUNAS_TABELA_SERVIDORES_VACANCIADOS,
} from "@/paginas/RelatoriosConsultasServidoresAtivos/dados/dadosEstaticos";
import { CAMINHOS } from "@/rotas/caminhos";
import { http } from "@/servicos/http";
import {
  servidorRelatorioVacanciado,
  simularRelatorioServidoresNoHttp,
} from "@/testes/mockRelatorioServidores";
import { ComProvedores } from "@/testes/renderizarComTema";
import { ServidoresVacanciados } from "../index";

const mockExportarXlsx = jest.fn();

jest.mock("@/hooks/useExportarXlsx", () => ({
  useExportarXlsx: () => ({
    exportarXlsx: mockExportarXlsx,
    exportando: false,
  }),
}));

const colunasPadraoExportacao = CHAVES_COLUNAS_PADRAO.map((chave) =>
  COLUNAS_TABELA_SERVIDORES_VACANCIADOS.find(
    (coluna) => coluna.chave === chave,
  )!,
);

function renderPagina() {
  return render(
    <ComProvedores rota={CAMINHOS.relatoriosConsultasServidoresVacanciados}>
      <Routes>
        <Route element={<LayoutBase />}>
          <Route
            path={CAMINHOS.relatoriosConsultasServidoresVacanciados}
            element={<ServidoresVacanciados />}
          />
        </Route>
      </Routes>
    </ComProvedores>,
  );
}

async function buscarServidores() {
  await userEvent.type(screen.getByLabelText("Nome do servidor"), "Ana");
  await userEvent.click(screen.getByRole("button", { name: /Buscar/ }));
  await screen.findByRole("button", { name: "Personalizar colunas" });
}

function titulosCabecalho() {
  const cabecalho = document.querySelector(".ant-table-thead") as HTMLElement;
  return within(cabecalho)
    .getAllByRole("columnheader")
    .map((celula) => celula.textContent)
    .filter(Boolean);
}

function rodapePainel() {
  return document.querySelector(
    ".ant-drawer-open .ant-drawer-footer",
  ) as HTMLElement;
}

async function aguardarPainelFechado() {
  await waitFor(() =>
    expect(document.querySelector(".ant-drawer-open")).not.toBeInTheDocument(),
  );
}

function opcaoDoSelect(texto: string): Promise<HTMLElement> {
  return screen.findByText(
    (_, elemento) =>
      Boolean(elemento?.classList.contains("ant-select-item-option-content")) &&
      elemento?.textContent === texto,
  );
}

function paramsDaChamada(config: unknown): Record<string, unknown> {
  return ((config as { params?: Record<string, unknown> } | undefined)
    ?.params ?? {}) as Record<string, unknown>;
}

describe("ServidoresVacanciados", () => {
  beforeEach(() => {
    mockExportarXlsx.mockClear();
    jest.mocked(http).get.mockClear();
    simularRelatorioServidoresNoHttp({
      vacanciados: [
        servidorRelatorioVacanciado,
        {
          ...servidorRelatorioVacanciado,
          uuid: "4",
          nome: "Bruno Vacancia",
          registro_funcional: "134405",
        },
      ],
    });
  });

  it("renderiza titulo e breadcrumb da tela", () => {
    renderPagina();

    expect(
      screen.getByRole("heading", { name: "Banco de servidores" }),
    ).toBeInTheDocument();

    const breadcrumb = document.querySelector(".ant-breadcrumb") as HTMLElement;
    expect(within(breadcrumb).getByText("Início")).toBeInTheDocument();
    expect(
      within(breadcrumb).getByText("Relatórios consultas"),
    ).toBeInTheDocument();
    expect(
      within(breadcrumb).getByText("Servidores vacanciados"),
    ).toBeInTheDocument();
  });

  it("nao chama o BFF ao abrir a pagina", () => {
    renderPagina();

    expect(jest.mocked(http).get).not.toHaveBeenCalled();
  });

  it("mostra as opcoes ao abrir a DRE sem chamar o BFF", async () => {
    renderPagina();

    await userEvent.click(
      screen.getByRole("combobox", {
        name: "Diretoria Regional de Educação (DRE)",
      }),
    );

    expect(
      await screen.findByRole("option", { name: "DRE Butantã" }),
    ).toBeInTheDocument();
    expect(jest.mocked(http).get).not.toHaveBeenCalled();
    expect(
      screen.queryByRole("button", { name: "Personalizar colunas" }),
    ).not.toBeInTheDocument();
  });

  it("busca no BFF so depois do Buscar com a DRE escolhida", async () => {
    renderPagina();

    await userEvent.click(
      screen.getByRole("combobox", {
        name: "Diretoria Regional de Educação (DRE)",
      }),
    );
    await userEvent.click(await opcaoDoSelect("DRE Butantã"));
    expect(jest.mocked(http).get).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole("button", { name: /Buscar/ }));

    expect(
      await screen.findByText("Ana Paula Vacancia"),
    ).toBeInTheDocument();
    expect(paramsDaChamada(jest.mocked(http).get.mock.calls[0][1])).toEqual(
      expect.objectContaining({
        status: "VACANCIADO",
        lotacao_dre: "DRE Butantã",
        page: 1,
        page_size: 10,
      }),
    );
  });

  it("renderiza o form de filtros de servidores", () => {
    renderPagina();

    expect(
      screen.getByRole("heading", { name: "Filtrar servidores" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Consulte as informações dos servidores com perfis vacanciados na SME. Se necessário, utilize os filtros para refinar a sua busca.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Nome do servidor")).toBeInTheDocument();
    expect(screen.getByLabelText("R.F")).toBeInTheDocument();
    expect(screen.getByLabelText("CPF")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Limpar filtros" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Buscar/ })).toBeInTheDocument();
  });

  it("exige ao menos um filtro ao buscar", async () => {
    renderPagina();

    await userEvent.click(screen.getByRole("button", { name: /Buscar/ }));

    expect(
      await screen.findByText("Preencha pelo menos um campo para buscar."),
    ).toBeInTheDocument();
  });

  it("limpa o alerta de filtro obrigatorio", async () => {
    renderPagina();

    await userEvent.click(screen.getByRole("button", { name: /Buscar/ }));
    expect(
      await screen.findByText("Preencha pelo menos um campo para buscar."),
    ).toBeInTheDocument();

    await userEvent.click(
      screen.getByRole("button", { name: "Limpar filtros" }),
    );

    await waitFor(() =>
      expect(
        screen.queryByText("Preencha pelo menos um campo para buscar."),
      ).not.toBeInTheDocument(),
    );
  });

  it("mostra a tabela apos a busca com resultados", async () => {
    renderPagina();
    await buscarServidores();

    expect(screen.getByText("Ana Paula Vacancia")).toBeInTheDocument();
    expect(
      jest.mocked(http).get.mock.calls.some(([, config]) => {
        const params = (config as { params?: { status?: string } } | undefined)
          ?.params;
        return params?.status === "VACANCIADO";
      }),
    ).toBe(true);
    expect(
      screen.getByRole("button", { name: "Personalizar colunas" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Exportar relatório" }),
    ).toBeInTheDocument();
  });

  it("exporta XLSX e mostra sucesso apos a busca", async () => {
    mockExportarXlsx.mockResolvedValueOnce(true);
    renderPagina();
    await buscarServidores();

    await userEvent.click(
      screen.getByRole("button", { name: "Exportar relatório" }),
    );

    expect(mockExportarXlsx).toHaveBeenCalledTimes(1);
    expect(mockExportarXlsx).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({ nome: "Ana Paula Vacancia" }),
      ]),
      colunasPadraoExportacao,
      "relatorio-servidores-vacanciados",
    );
    expect(await screen.findByText("Sucesso!")).toBeInTheDocument();
    expect(screen.getByText("O relatório foi baixado.")).toBeInTheDocument();
  });

  it("mostra erro quando a exportacao XLSX falha", async () => {
    mockExportarXlsx.mockRejectedValueOnce(new Error("falha"));
    renderPagina();
    await buscarServidores();

    await userEvent.click(
      screen.getByRole("button", { name: "Exportar relatório" }),
    );

    expect(await screen.findByText("Erro!")).toBeInTheDocument();
    expect(
      screen.getByText(
        "Não conseguimos baixar o relatório. Por favor, tente novamente!",
      ),
    ).toBeInTheDocument();
  });

  it("personaliza as colunas da tabela ao salvar", async () => {
    renderPagina();
    await buscarServidores();

    expect(titulosCabecalho()).toEqual([
      "Nome",
      "R.F",
      "CPF",
      "CL",
      "Vínculo",
      "Último cargo",
      "Função",
    ]);

    await userEvent.click(
      screen.getByRole("button", { name: "Personalizar colunas" }),
    );
    const painel = await screen.findByRole("dialog");

    await userEvent.click(
      within(painel).getByRole("checkbox", { name: "Atividade" }),
    );
    expect(
      within(painel).getByText(/itens padrão já estão selecionados/),
    ).toBeInTheDocument();

    await userEvent.click(
      within(painel).getByRole("checkbox", { name: "CPF" }),
    );
    await userEvent.click(
      within(painel).getByRole("checkbox", { name: "Classificação" }),
    );
    await userEvent.click(
      within(rodapePainel()).getByRole("button", { name: "Salvar" }),
    );
    await aguardarPainelFechado();

    expect(titulosCabecalho()).toEqual([
      "Nome",
      "R.F",
      "CL",
      "Vínculo",
      "Último cargo",
      "Função",
      "Classificação",
      "Geral",
      "PCD",
      "NNA",
    ]);
  });

  it("mantem as colunas ao cancelar a personalizacao", async () => {
    renderPagina();
    await buscarServidores();

    const colunasIniciais = titulosCabecalho();

    await userEvent.click(
      screen.getByRole("button", { name: "Personalizar colunas" }),
    );
    const painel = await screen.findByRole("dialog");
    await userEvent.click(
      within(painel).getByRole("checkbox", { name: "CPF" }),
    );
    await userEvent.click(
      within(rodapePainel()).getByRole("button", { name: "Cancelar" }),
    );
    await aguardarPainelFechado();

    expect(titulosCabecalho()).toEqual(colunasIniciais);

    await userEvent.click(
      screen.getByRole("button", { name: "Personalizar colunas" }),
    );
    const painelReaberto = await screen.findByRole("dialog");
    expect(
      within(painelReaberto).getByRole("checkbox", { name: "CPF" }),
    ).toBeChecked();
  });

  it("mostra mensagem quando nenhum servidor e encontrado", async () => {
    renderPagina();

    await userEvent.type(
      screen.getByPlaceholderText("Exemplo: João da Silva"),
      "Nome Inexistente Xyz",
    );
    await userEvent.click(screen.getByRole("button", { name: "Buscar" }));

    expect(
      await screen.findByText("Não encontramos dados para esta busca"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Exportar relatório" }),
    ).toBeDisabled();
  });

  it("abre e fecha o painel de mais detalhes pela linha da tabela", async () => {
    renderPagina();
    await userEvent.type(screen.getByLabelText("Nome do servidor"), "Vacancia");
    await userEvent.click(screen.getByRole("button", { name: /Buscar/ }));
    await screen.findByRole("button", { name: "Personalizar colunas" });

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    const [, segundoBotao] = screen.getAllByRole("button", {
      name: "Mais detalhes",
    });
    await userEvent.click(segundoBotao);

    const painel = await screen.findByRole("dialog");
    const identificacao = within(painel).getByRole("region", {
      name: "Identificação do servidor",
    });
    expect(
      within(identificacao).getByText("Bruno Vacancia"),
    ).toBeInTheDocument();
    expect(
      within(identificacao).queryByText("Ana Paula Vacancia"),
    ).not.toBeInTheDocument();
    expect(within(painel).getByText("Último cargo")).toBeInTheDocument();
    expect(
      within(painel).getByText("Atualização cadastral e afastamento"),
    ).toBeInTheDocument();

    await userEvent.click(
      within(rodapePainel()).getByRole("button", { name: "Fechar" }),
    );

    await aguardarPainelFechado();
  });
});
