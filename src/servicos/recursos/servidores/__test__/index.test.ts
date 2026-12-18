import { http } from "@/servicos/http";
import {
  atualizarServidorAtivo,
  ErroCadastroDesatualizado,
  obterServidorAtivo,
  pesquisarServidores,
  reativarServidor,
  ServidorNaoEncontradoError,
  URL,
} from "..";

jest.mock("@/servicos/http", () => ({
  http: {
    get: jest.fn(),
    patch: jest.fn(),
  },
}));

const httpMock = jest.mocked(http);

describe("URL", () => {
  it("monta as rotas unificadas do BFF", () => {
    expect(URL.servidores()).toBe("/api/v1/locus/servidores/");
    expect(URL.servidor("1234567")).toBe("/api/v1/locus/servidores/1234567/");
  });
});

describe("pesquisarServidores", () => {
  beforeEach(() => {
    httpMock.get.mockReset();
  });

  it("consulta servidores ativos no BFF e mapeia o resumo", async () => {
    httpMock.get.mockResolvedValueOnce({
      data: {
        results: [
          {
            registro_funcional: "8123409",
            nome: "Maria Aparecida dos Santos",
            cpf: "51738204603",
          },
        ],
      },
    });

    const resultado = await pesquisarServidores("maria").response;

    expect(httpMock.get).toHaveBeenCalledWith(
      "/api/v1/locus/servidores/",
      expect.objectContaining({
        params: expect.objectContaining({
          status: "ATIVO",
          search: "maria",
          page_size: 50,
        }),
      }),
    );
    expect(resultado).toEqual([
      {
        rf: "8123409",
        nome: "Maria Aparecida dos Santos",
        cpf: "51738204603",
      },
    ]);
  });

  it("consulta vacanciados quando o tipo da busca e vacanciados", async () => {
    httpMock.get.mockResolvedValueOnce({ data: { results: [] } });

    await pesquisarServidores("ana", undefined, "vacanciados").response;

    expect(httpMock.get).toHaveBeenCalledWith(
      "/api/v1/locus/servidores/",
      expect.objectContaining({
        params: expect.objectContaining({
          status: "VACANCIADO",
        }),
      }),
    );
  });

  it("permite cancelar a consulta", () => {
    httpMock.get.mockResolvedValueOnce({ data: { results: [] } });
    const { abort } = pesquisarServidores("maria");

    expect(() => abort()).not.toThrow();
  });
});

describe("obterServidorAtivo", () => {
  beforeEach(() => {
    httpMock.get.mockReset();
  });

  it("busca o detalhe pelo RF", async () => {
    httpMock.get.mockResolvedValueOnce({
      data: {
        nome: "Maria",
        registro_funcional: "1234567",
        cpf: "12345678901",
        realocado: false,
        liminar: false,
        remocao: false,
      },
    });

    const servidor = await obterServidorAtivo("1234567").response;

    expect(httpMock.get).toHaveBeenCalledWith(
      "/api/v1/locus/servidores/1234567/",
      expect.any(Object),
    );
    expect(servidor.registro_funcional).toBe("1234567");
  });

  it("aceita classificacoes numericas do backend e converte para string", async () => {
    httpMock.get.mockResolvedValueOnce({
      data: {
        nome: "Maria",
        registro_funcional: "134397",
        cpf: "12345678901",
        classificacao_geral: 142,
        classificacao_nna: null,
        classificacao_pcd: 3,
        realocado: false,
        liminar: false,
        remocao: false,
      },
    });

    const servidor = await obterServidorAtivo("134397").response;

    expect(servidor.classificacao_geral).toBe("142");
    expect(servidor.classificacao_nna).toBe("");
    expect(servidor.classificacao_pcd).toBe("3");
  });
});

describe("atualizarServidorAtivo", () => {
  beforeEach(() => {
    httpMock.patch.mockReset();
  });

  it("envia o patch parcial", async () => {
    httpMock.patch.mockResolvedValueOnce({
      data: {
        nome: "Maria",
        registro_funcional: "1234567",
        cpf: "12345678901",
        atividade: "REGÊNCIA",
        realocado: true,
        liminar: false,
        remocao: false,
      },
    });

    const servidor = await atualizarServidorAtivo("1234567", {
      realocado: true,
    }).response;

    expect(httpMock.patch).toHaveBeenCalledWith(
      "/api/v1/locus/servidores/1234567/",
      { realocado: true },
      expect.any(Object),
    );
    expect(servidor.realocado).toBe(true);
  });

  it("converte 409 em ErroCadastroDesatualizado", async () => {
    const { AxiosError } = await import("axios");
    httpMock.patch.mockRejectedValueOnce(
      new AxiosError("Conflict", "ERR_BAD_REQUEST", undefined, undefined, {
        status: 409,
        data: {},
        statusText: "Conflict",
        headers: {},
        config: {} as never,
      }),
    );

    await expect(
      atualizarServidorAtivo("1234567", { realocado: true }).response,
    ).rejects.toBeInstanceOf(ErroCadastroDesatualizado);
  });
});

describe("reativarServidor", () => {
  afterEach(() => window.history.pushState({}, "", "/"));

  it("monta a URL de reativacao pelo RF", () => {
    expect(URL.reativar("1234567")).toBe(
      "/api/v1/servidores/1234567/reativar/",
    );
  });

  it("resolve a reativacao", async () => {
    await expect(reativarServidor("1234567").response).resolves.toEqual({
      sucesso: true,
      mensagem: "O perfil do servidor foi reativado.",
    });
  });

  it("rejeita quando o servidor nao existe", async () => {
    await expect(reativarServidor("0000000").response).rejects.toBeInstanceOf(
      ServidorNaoEncontradoError,
    );
  });

  it("simula erro com ?erro=1", async () => {
    window.history.pushState({}, "", "/?erro=1");

    await expect(reativarServidor("1234567").response).rejects.toThrow(
      "Erro simulado na reativação do servidor",
    );
  });
});
