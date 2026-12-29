import type { ReactNode } from "react";
import { act, renderHook, waitFor } from "@testing-library/react";
import { reativarServidor } from "@/servicos/recursos/servidores";
import { ComProvedores } from "@/testes/renderizarComTema";
import { useReativarServidor } from "../useReativarServidor";

jest.mock("@/servicos/recursos/servidores", () => {
  const real = jest.requireActual("@/servicos/recursos/servidores");
  return { ...real, reativarServidor: jest.fn() };
});

const reativarMock = jest.mocked(reativarServidor);

function envolver({ children }: { children: ReactNode }) {
  return <ComProvedores>{children}</ComProvedores>;
}

describe("useReativarServidor", () => {
  afterEach(() => reativarMock.mockReset());

  it("envia o POST de reativacao pelo RF", async () => {
    reativarMock.mockReturnValue({
      response: Promise.resolve({
        nome: "Maria",
        registro_funcional: "1234567",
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
      }),
      abort: jest.fn(),
    });

    const { result } = renderHook(() => useReativarServidor("1234567"), {
      wrapper: envolver,
    });

    await act(async () => {
      await result.current.mutateAsync();
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(reativarMock).toHaveBeenCalledWith("1234567");
  });
});
