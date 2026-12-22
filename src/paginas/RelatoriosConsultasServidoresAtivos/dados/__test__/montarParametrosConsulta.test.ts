import { montarParametrosConsulta } from "../montarParametrosConsulta";

describe("montarParametrosConsulta", () => {
  it("envia somente os filtros aceitos pelo backend", () => {
    expect(
      montarParametrosConsulta(
        "ativos",
        {
          nome: "Maria",
          rf: "134.397",
          cpf: "04888328617",
          dre: "DRE Butantã",
          unidadeEducacional: "326236",
          cargoAtual: "1001",
          liminar: "sim",
          tipoLaudo: "TEMPORÁRIO",
          grupoAtividades: "DOCENTE",
          tipoVaga: "VAGA_DEFINITIVA",
        },
        2,
        10,
      ),
    ).toEqual({
      status: "ATIVO",
      nome: "Maria",
      registro_funcional: "134397",
      cpf: "048.883.286-17",
      lotacao_dre: "DRE Butantã",
      lotacao_codigo_eol: "326236",
      codigo_cargo: "1001",
      readaptacao_tipo_laudo: "TEMPORÁRIO",
      readaptacao_atividade: "DOCENTE",
      tipo_vaga_ocupada: "VAGA_DEFINITIVA",
      liminar: true,
      page: 2,
      page_size: 10,
    });
  });

  it("usa status VACANCIADO na consulta de vacanciados", () => {
    expect(
      montarParametrosConsulta("vacanciados", { nome: "Ana" }).status,
    ).toBe("VACANCIADO");
  });
});
