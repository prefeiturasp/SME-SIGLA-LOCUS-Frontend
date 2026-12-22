import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes } from "react-router-dom";
import { LayoutBase } from "@/componentes/layout/LayoutBase";
import { CAMINHOS } from "@/rotas/caminhos";
import { http } from "@/servicos/http";
import {
  servidorRelatorioAtivo,
  servidorRelatorioAtivoDois,
  simularRelatorioServidoresNoHttp,
} from "@/testes/mockRelatorioServidores";
import { ComProvedores } from "@/testes/renderizarComTema";
import {
  CHAVES_COLUNAS_PADRAO,
  COLUNAS_TABELA_SERVIDORES,
} from "../dados/dadosEstaticos";
import { ServidoresAtivos } from "../index";

const mockExportarXlsx = jest.fn();

jest.mock("@/hooks/useExportarXlsx", () => ({
  useExportarXlsx: () => ({
    exportarXlsx: mockExportarXlsx,
    exportando: false,
  }),
}));

const colunasPadraoExportacao = CHAVES_COLUNAS_PADRAO.map((chave) =>
  COLUNAS_TABELA_SERVIDORES.find((coluna) => coluna.chave === chave)!,
);

function renderPagina() {
  return render(
    <ComProvedores rota={CAMINHOS.relatoriosConsultasServidoresAtivos}>
      <Routes>
        <Route element={<LayoutBase />}>
          <Route
            path={CAMINHOS.relatoriosConsultasServidoresAtivos}
            element={<ServidoresAtivos />}
          />
        </Route>
      </Routes>
    </ComProvedores>,
  );
}

async function buscarServidores() {
  await userEvent.type(screen.getByLabelText("Nome do servidor"), "Maria");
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

function chamadasDeBusca() {
  return jest.mocked(http).get.mock.calls.filter(([, config]) => {
    const params = paramsDaChamada(config);
    return Object.keys(params).some(
      (chave) => chave !== "status" && chave !== "page" && chave !== "page_size",
    );
  });
}

describe("ServidoresAtivos", () => {
  beforeEach(() => {
    mockExportarXlsx.mockClear();
    jest.mocked(http).get.mockClear();
    simularRelatorioServidoresNoHttp();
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
      within(breadcrumb).getByText("Servidores ativos"),
    ).toBeInTheDocument();
  });

  it("mostra as opcoes ao abrir a DRE sem chamar o BFF", async () => {
    renderPagina();

    await userEvent.click(
      screen.getByRole("combobox", {
        name: "Diretoria Regional de Educação (DRE)",
      }),
    );

    expect(await opcaoDoSelect("DRE Butantã")).toBeInTheDocument();
    expect(jest.mocked(http).get).not.toHaveBeenCalled();
    expect(
      screen.queryByRole("button", { name: "Personalizar colunas" }),
    ).not.toBeInTheDocument();
  });

  it("mostra DRE e cargo do catalogo e filtra as unidades da DRE", async () => {
    renderPagina();

    const campoDre = screen.getByRole("combobox", {
      name: "Diretoria Regional de Educação (DRE)",
    });
    await userEvent.click(campoDre);
    expect(await opcaoDoSelect("DRE Butantã")).toBeInTheDocument();
    expect(await opcaoDoSelect("DRE Itaquera")).toBeInTheDocument();

    await userEvent.click(await opcaoDoSelect("DRE Butantã"));
    await waitFor(() =>
      expect(
        screen.getByRole("combobox", { name: "Unidade educacional" }),
      ).toBeEnabled(),
    );
    await userEvent.click(
      screen.getByRole("combobox", { name: "Unidade educacional" }),
    );

    expect(await opcaoDoSelect("EMEI Rio Pequeno")).toBeInTheDocument();
    expect(
      screen.queryByText(
        (_, elemento) =>
          Boolean(
            elemento?.classList.contains("ant-select-item-option-content"),
          ) && elemento?.textContent === "EMEF José Bonifácio",
      ),
    ).not.toBeInTheDocument();

    await userEvent.click(
      screen.getByRole("combobox", { name: "Cargo atual" }),
    );
    expect(
      await opcaoDoSelect("1001 - PROFESSOR DE EDUCACAO INFANTIL"),
    ).toBeInTheDocument();
    expect(jest.mocked(http).get).not.toHaveBeenCalled();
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

    await waitFor(() => expect(chamadasDeBusca()).toHaveLength(1));
    expect(paramsDaChamada(chamadasDeBusca()[0][1])).toEqual(
      expect.objectContaining({
        status: "ATIVO",
        lotacao_dre: "DRE Butantã",
        page: 1,
        page_size: 10,
      }),
    );
    expect(await screen.findByText("Maria Silva Santos")).toBeInTheDocument();
    expect(screen.queryByText("Maria Oliveira Costa")).not.toBeInTheDocument();
  });

  it("nao chama o BFF ao abrir a pagina", () => {
    renderPagina();

    expect(jest.mocked(http).get).not.toHaveBeenCalled();
  });

  it("nao chama a listagem quando a busca e feita sem filtro", async () => {
    renderPagina();

    await userEvent.click(screen.getByRole("button", { name: /Buscar/ }));

    expect(
      await screen.findByText("Preencha pelo menos um campo para buscar."),
    ).toBeInTheDocument();
    expect(jest.mocked(http).get).not.toHaveBeenCalled();
    expect(chamadasDeBusca()).toHaveLength(0);
  });

  it("mostra as opcoes de laudo, grupo e tipo de vaga do print", async () => {
    renderPagina();

    await userEvent.click(screen.getByRole("combobox", { name: "Tipo de laudo" }));
    expect(await opcaoDoSelect("Temporário")).toBeInTheDocument();
    expect(await opcaoDoSelect("Trabalho")).toBeInTheDocument();
    expect(await opcaoDoSelect("Definitivo")).toBeInTheDocument();

    await userEvent.click(
      screen.getByRole("combobox", { name: "Grupo de atividades" }),
    );
    expect(await opcaoDoSelect("Docente")).toBeInTheDocument();
    expect(await opcaoDoSelect("Apoio à equipe gestora")).toBeInTheDocument();
    expect(
      await opcaoDoSelect("Apoio à secretaria escolar e famílias"),
    ).toBeInTheDocument();

    await userEvent.click(screen.getByRole("combobox", { name: "Tipo de vaga" }));
    expect(await opcaoDoSelect("Vaga definitiva")).toBeInTheDocument();
    expect(await opcaoDoSelect("Vaga precária")).toBeInTheDocument();
    expect(await opcaoDoSelect("Vaga ocupada")).toBeInTheDocument();
    expect(jest.mocked(http).get).not.toHaveBeenCalled();
  });

  it("busca no BFF com tipo de vaga, laudo e grupo", async () => {
    renderPagina();

    await userEvent.click(screen.getByRole("combobox", { name: "Tipo de laudo" }));
    await userEvent.click(await opcaoDoSelect("Temporário"));
    await userEvent.click(
      screen.getByRole("combobox", { name: "Grupo de atividades" }),
    );
    await userEvent.click(await opcaoDoSelect("Docente"));
    await userEvent.click(screen.getByRole("combobox", { name: "Tipo de vaga" }));
    await userEvent.click(await opcaoDoSelect("Vaga precária"));
    expect(jest.mocked(http).get).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole("button", { name: /Buscar/ }));

    await waitFor(() => expect(chamadasDeBusca()).toHaveLength(1));
    expect(paramsDaChamada(chamadasDeBusca()[0][1])).toEqual(
      expect.objectContaining({
        status: "ATIVO",
        readaptacao_tipo_laudo: "TEMPORÁRIO",
        readaptacao_atividade: "DOCENTE",
        tipo_vaga_ocupada: "VAGA_PRECÁRIA",
        page: 1,
        page_size: 10,
      }),
    );
    expect(await screen.findByText("Maria Silva Santos")).toBeInTheDocument();
    expect(screen.queryByText("Maria Oliveira Costa")).not.toBeInTheDocument();
  });

  it("busca no BFF com filtros e mostra o cargo atual", async () => {
    renderPagina();
    await buscarServidores();

    expect(paramsDaChamada(chamadasDeBusca()[0][1])).toEqual(
      expect.objectContaining({
        status: "ATIVO",
        nome: "Maria",
      }),
    );
    expect(screen.getByText("Maria Silva Santos")).toBeInTheDocument();
    expect(
      screen.getAllByText("1001 - PROFESSOR DE EDUCACAO INFANTIL").length,
    ).toBeGreaterThan(0);
    expect(screen.getByText(/Mostrando 1-2 de 2 registro/)).toBeInTheDocument();
  });

  it("troca de pagina mantendo os filtros da busca", async () => {
    const ativos = Array.from({ length: 11 }, (_, indice) => ({
      ...servidorRelatorioAtivo,
      uuid: String(indice + 1),
      nome: `Maria Servidor ${indice + 1}`,
      registro_funcional: String(134300 + indice),
    }));
    simularRelatorioServidoresNoHttp({ ativos });
    renderPagina();
    await buscarServidores();

    await userEvent.click(screen.getByTitle("2"));

    expect(await screen.findByText("Maria Servidor 11")).toBeInTheDocument();
    expect(paramsDaChamada(chamadasDeBusca().at(-1)?.[1])).toEqual(
      expect.objectContaining({
        nome: "Maria",
        page: 2,
      }),
    );
  });

  it("exporta todos os servidores filtrados com as colunas visiveis", async () => {
    mockExportarXlsx.mockResolvedValueOnce(true);
    renderPagina();
    await buscarServidores();

    await userEvent.click(
      screen.getByRole("button", { name: "Exportar relatório" }),
    );

    expect(mockExportarXlsx).toHaveBeenCalledTimes(1);
    expect(mockExportarXlsx).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({ nome: "Maria Silva Santos" }),
        expect.objectContaining({ nome: "Maria Oliveira Costa" }),
      ]),
      colunasPadraoExportacao,
      "relatorio-banco-servidores",
    );
    expect(await screen.findByText("Sucesso!")).toBeInTheDocument();
    expect(screen.getByText("O relatório foi baixado.")).toBeInTheDocument();
  });

  it("mostra erro quando a exportacao XLSX falha", async () => {
    mockExportarXlsx.mockRejectedValueOnce(new Error("falha"));
    renderPagina();
    await buscarServidores();

    await userEvent.click(
      await screen.findByRole("button", { name: "Exportar relatório" }),
    );

    expect(await screen.findByText("Erro!")).toBeInTheDocument();
    expect(
      screen.getByText(
        "Não conseguimos baixar o relatório. Por favor, tente novamente!",
      ),
    ).toBeInTheDocument();
  });

  it("mostra mensagem quando nenhum servidor e encontrado e desabilita a exportacao", async () => {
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

  it("exibe traco nos campos nulos da tabela", async () => {
    simularRelatorioServidoresNoHttp({
      ativos: [
        {
          ...servidorRelatorioAtivo,
          cl: "",
          classificacao_pcd: "",
        },
      ],
    });
    renderPagina();
    await buscarServidores();

    expect(screen.getAllByText("-").length).toBeGreaterThan(0);
  });

  it("mantem filtros e resultados quando a listagem falha", async () => {
    renderPagina();
    await buscarServidores();
    expect(screen.getByText("Maria Silva Santos")).toBeInTheDocument();

    simularRelatorioServidoresNoHttp({ falharListagem: true });
    await userEvent.clear(screen.getByLabelText("Nome do servidor"));
    await userEvent.type(screen.getByLabelText("Nome do servidor"), "Mari");
    await userEvent.click(screen.getByRole("button", { name: /Buscar/ }));

    expect(
      await screen.findByText(
        "Não conseguimos buscar os servidores. Por favor, tente novamente!",
      ),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Nome do servidor")).toHaveValue("Mari");
    expect(screen.getByText("Maria Silva Santos")).toBeInTheDocument();
  });

  it("abre e fecha o painel de mais detalhes pela linha da tabela", async () => {
    renderPagina();
    await buscarServidores();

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
      within(identificacao).getByText("Maria Oliveira Costa"),
    ).toBeInTheDocument();
    expect(
      within(identificacao).queryByText("Maria Silva Santos"),
    ).not.toBeInTheDocument();
    expect(within(painel).getByText("Cargo atual")).toBeInTheDocument();
    expect(
      within(painel).getByText("Atualização cadastral e afastamento"),
    ).toBeInTheDocument();
    expect(jest.mocked(http).get).toHaveBeenCalledWith(
      `/api/v1/locus/servidores/${servidorRelatorioAtivoDois.registro_funcional}/`,
      expect.any(Object),
    );

    await userEvent.click(
      within(rodapePainel()).getByRole("button", { name: "Fechar" }),
    );

    await aguardarPainelFechado();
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
      "Cargo atual",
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
    expect(
      within(painel).getByRole("checkbox", { name: "Atividade" }),
    ).not.toBeChecked();

    await userEvent.click(
      within(painel).getByRole("checkbox", { name: "CPF" }),
    );
    expect(
      within(painel).queryByText(/itens padrão já estão selecionados/),
    ).not.toBeInTheDocument();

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
      "Cargo atual",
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
});
