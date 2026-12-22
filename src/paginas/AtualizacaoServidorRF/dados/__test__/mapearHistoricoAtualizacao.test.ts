import { mapearHistoricoAtualizacao } from "../mapearHistoricoAtualizacao";

describe("mapearHistoricoAtualizacao", () => {
  it("converte o historico da API para a linha da tabela", () => {
    expect(
      mapearHistoricoAtualizacao({
        uuid: "hist-1",
        motivo: "Realocação",
        data_documento: "2026-03-15",
        documento: "Portaria nº 184/2026",
      }),
    ).toEqual({
      id: "hist-1",
      motivo: "Realocação",
      data: "2026-03-15",
      documento: "Portaria nº 184/2026",
    });
  });

  it("omite o documento quando o backend envia string vazia", () => {
    expect(
      mapearHistoricoAtualizacao({
        uuid: "hist-2",
        motivo: "Ingresso",
        data_documento: "2021-03-08",
        documento: "",
      }).documento,
    ).toBeUndefined();
  });
});
