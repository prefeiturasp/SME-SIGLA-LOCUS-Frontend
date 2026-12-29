import { http } from "@/servicos/http";
import {
  atualizarServidorAtivo,
  criarHistoricoAtualizacao,
  ErroCadastroDesatualizado,
  listarServidores,
  listarTodosServidores,
  TAMANHO_PAGINA_LISTA_COMPLETA,
  obterHistoricoAtualizacoes,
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
    post: jest.fn(),
  },
}));

const httpMock = jest.mocked(http);

describe("URL", () => {
  it("monta as rotas unificadas do BFF", () => {
    expect(URL.servidores()).toBe("/api/v1/locus/servidores/");
    expect(URL.servidor("1234567")).toBe("/api/v1/locus/servidores/1234567/");
    expect(URL.historicoAtualizacoes("1234567")).toBe(
      "/api/v1/locus/servidores/1234567/historico-atualizacoes/",
    );
    expect(URL.reativar("1234567")).toBe(
      "/api/v1/locus/servidores/1234567/reativar/",
    );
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

describe("listarServidores", () => {
  beforeEach(() => {
    httpMock.get.mockReset();
  });

  it("envia status, filtros, pagina e tamanho para o BFF", async () => {
    httpMock.get.mockResolvedValueOnce({
      data: {
        count: 1,
        next: null,
        previous: null,
        results: [
          {
            nome: "Maria Silva Santos",
            registro_funcional: "134397",
            cpf: "048.883.286-17",
            cargo_atual: "PROFESSOR DE EDUCACAO INFANTIL",
            codigo_cargo: "1001",
          },
        ],
      },
    });

    const pagina = await listarServidores({
      status: "ATIVO",
      nome: "Maria",
      page: 1,
      page_size: 10,
    }).response;

    expect(httpMock.get).toHaveBeenCalledWith(
      "/api/v1/locus/servidores/",
      expect.objectContaining({
        params: expect.objectContaining({
          status: "ATIVO",
          nome: "Maria",
          page: 1,
          page_size: 10,
        }),
      }),
    );
    expect(pagina.count).toBe(1);
    expect(pagina.results[0].registro_funcional).toBe("134397");
  });

  it("busca a lista completa com page_size ampliado", async () => {
    httpMock.get.mockResolvedValueOnce({
      data: {
        count: 2,
        next: null,
        previous: null,
        results: [
          {
            nome: "Maria Silva Santos",
            registro_funcional: "134397",
            cpf: "048.883.286-17",
          },
          {
            nome: "Maria Oliveira Costa",
            registro_funcional: "134398",
            cpf: "874.321.973-00",
          },
        ],
      },
    });

    const servidores = await listarTodosServidores({ status: "ATIVO" })
      .response;

    expect(httpMock.get).toHaveBeenCalledTimes(1);
    expect(httpMock.get).toHaveBeenCalledWith(
      "/api/v1/locus/servidores/",
      expect.objectContaining({
        params: expect.objectContaining({
          status: "ATIVO",
          page: 1,
          page_size: TAMANHO_PAGINA_LISTA_COMPLETA,
        }),
      }),
    );
    expect(servidores).toHaveLength(2);
  });

  it("percorre as paginas seguintes ao listar todos os servidores", async () => {
    httpMock.get
      .mockResolvedValueOnce({
        data: {
          count: 2,
          next: "/api/v1/locus/servidores/?page=2",
          results: [
            {
              nome: "Maria Silva Santos",
              registro_funcional: "134397",
              cpf: "048.883.286-17",
            },
          ],
        },
      })
      .mockResolvedValueOnce({
        data: {
          count: 2,
          next: null,
          results: [
            {
              nome: "Maria Oliveira Costa",
              registro_funcional: "134398",
              cpf: "874.321.973-00",
            },
          ],
        },
      });

    const servidores = await listarTodosServidores({ status: "ATIVO" })
      .response;

    expect(httpMock.get).toHaveBeenCalledTimes(2);
    expect(servidores.map((item) => item.registro_funcional)).toEqual([
      "134397",
      "134398",
    ]);
  });

  it("percorre as paginas seguintes quando o BFF envia links.next", async () => {
    httpMock.get
      .mockResolvedValueOnce({
        data: {
          count: 2,
          links: { next: "http://localhost/api/v1/servidores/?page=2" },
          results: [
            {
              nome: "Maria Silva Santos",
              registro_funcional: "134397",
              cpf: "048.883.286-17",
            },
          ],
        },
      })
      .mockResolvedValueOnce({
        data: {
          count: 2,
          links: { next: null },
          results: [
            {
              nome: "Maria Oliveira Costa",
              registro_funcional: "134398",
              cpf: "874.321.973-00",
            },
          ],
        },
      });

    const servidores = await listarTodosServidores({ status: "ATIVO" })
      .response;

    expect(httpMock.get).toHaveBeenCalledTimes(2);
    expect(servidores.map((item) => item.registro_funcional)).toEqual([
      "134397",
      "134398",
    ]);
  });

  it("permite cancelar a listagem completa", () => {
    httpMock.get.mockResolvedValueOnce({
      data: { count: 0, next: null, previous: null, results: [] },
    });
    const { abort } = listarTodosServidores({ status: "ATIVO" });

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

const HISTORICO_API = {
  uuid: "hist-1",
  servidor_uuid: "srv-1",
  servidor_registro_funcional: "1234567",
  servidor_status: "ATIVO",
  motivo: "Realocação",
  data_documento: "2026-03-15",
  documento: "Portaria nº 184/2026",
  criado_em: "2026-03-15T12:00:00Z",
  atualizado_em: "2026-03-15T12:00:00Z",
};

describe("obterHistoricoAtualizacoes", () => {
  beforeEach(() => {
    httpMock.get.mockReset();
  });

  it("lista o historico do RF", async () => {
    httpMock.get.mockResolvedValueOnce({ data: [HISTORICO_API] });

    const historico = await obterHistoricoAtualizacoes("1234567").response;

    expect(httpMock.get).toHaveBeenCalledWith(
      "/api/v1/locus/servidores/1234567/historico-atualizacoes/",
      expect.any(Object),
    );
    expect(historico).toHaveLength(1);
    expect(historico[0]?.motivo).toBe("Realocação");
    expect(historico[0]?.documento).toBe("Portaria nº 184/2026");
  });

  it("converte documento nulo em string vazia", async () => {
    httpMock.get.mockResolvedValueOnce({
      data: [{ ...HISTORICO_API, documento: null }],
    });

    const historico = await obterHistoricoAtualizacoes("1234567").response;

    expect(historico[0]?.documento).toBe("");
  });

  it("converte 404 em ServidorNaoEncontradoError", async () => {
    const { AxiosError } = await import("axios");
    httpMock.get.mockRejectedValueOnce(
      new AxiosError("Not Found", "ERR_BAD_REQUEST", undefined, undefined, {
        status: 404,
        data: {},
        statusText: "Not Found",
        headers: {},
        config: {} as never,
      }),
    );

    await expect(
      obterHistoricoAtualizacoes("0000000").response,
    ).rejects.toBeInstanceOf(ServidorNaoEncontradoError);
  });

  it("permite cancelar a consulta", () => {
    httpMock.get.mockResolvedValueOnce({ data: [] });
    const { abort } = obterHistoricoAtualizacoes("1234567");

    expect(() => abort()).not.toThrow();
  });
});

describe("criarHistoricoAtualizacao", () => {
  beforeEach(() => {
    httpMock.post.mockReset();
  });

  it("envia motivo, data_documento e documento", async () => {
    httpMock.post.mockResolvedValueOnce({ data: HISTORICO_API });

    const criado = await criarHistoricoAtualizacao("1234567", {
      motivo: "Realocação",
      data_documento: "2026-03-15",
      documento: "Portaria nº 184/2026",
    }).response;

    expect(httpMock.post).toHaveBeenCalledWith(
      "/api/v1/locus/servidores/1234567/historico-atualizacoes/",
      {
        motivo: "Realocação",
        data_documento: "2026-03-15",
        documento: "Portaria nº 184/2026",
      },
      expect.any(Object),
    );
    expect(criado.uuid).toBe("hist-1");
  });

  it("converte 404 em ServidorNaoEncontradoError", async () => {
    const { AxiosError } = await import("axios");
    httpMock.post.mockRejectedValueOnce(
      new AxiosError("Not Found", "ERR_BAD_REQUEST", undefined, undefined, {
        status: 404,
        data: {},
        statusText: "Not Found",
        headers: {},
        config: {} as never,
      }),
    );

    await expect(
      criarHistoricoAtualizacao("0000000", {
        motivo: "Ingresso",
        data_documento: "2026-03-15",
        documento: "",
      }).response,
    ).rejects.toBeInstanceOf(ServidorNaoEncontradoError);
  });

  it("permite cancelar o envio", () => {
    httpMock.post.mockResolvedValueOnce({ data: HISTORICO_API });
    const { abort } = criarHistoricoAtualizacao("1234567", {
      motivo: "Ingresso",
      data_documento: "2026-03-15",
      documento: "",
    });

    expect(() => abort()).not.toThrow();
  });
});

describe("reativarServidor", () => {
  beforeEach(() => {
    httpMock.post.mockReset();
  });

  it("envia o POST de reativacao pelo RF", async () => {
    httpMock.post.mockResolvedValueOnce({
      data: {
        nome: "Maria",
        registro_funcional: "1234567",
        cpf: "12345678901",
        realocado: false,
        liminar: false,
        remocao: false,
      },
    });

    const servidor = await reativarServidor("1234567").response;

    expect(httpMock.post).toHaveBeenCalledWith(
      "/api/v1/locus/servidores/1234567/reativar/",
      undefined,
      expect.any(Object),
    );
    expect(servidor.registro_funcional).toBe("1234567");
  });

  it("converte 404 em ServidorNaoEncontradoError", async () => {
    const { AxiosError } = await import("axios");
    httpMock.post.mockRejectedValueOnce(
      new AxiosError("Not Found", "ERR_BAD_REQUEST", undefined, undefined, {
        status: 404,
        data: {},
        statusText: "Not Found",
        headers: {},
        config: {} as never,
      }),
    );

    await expect(reativarServidor("0000000").response).rejects.toBeInstanceOf(
      ServidorNaoEncontradoError,
    );
  });

  it("permite cancelar a reativacao", () => {
    httpMock.post.mockResolvedValueOnce({
      data: {
        nome: "Maria",
        registro_funcional: "1234567",
        cpf: "12345678901",
      },
    });
    const { abort } = reativarServidor("1234567");

    expect(() => abort()).not.toThrow();
  });
});
