import dayjs from "dayjs";
import type { ServidorAtivo } from "@/servicos/recursos/servidores";
import {
  apenasCamposAlterados,
  converterServidorAtivoEmForm,
  perfilVaiFicarVacanciado,
  prepararCamposEditaveisParaEnvio,
} from "../mapearServidorAtivo";

const SERVIDOR: ServidorAtivo = {
  nome: "Maria Silva",
  registro_funcional: "7654321",
  cpf: "12345678910",
  cl: "01",
  vinculo: "01",
  cargo_atual: "Professor",
  codigo_cargo: "1000",
  situacao_funcional: "ATIVO",
  atividade: "REGÊNCIA",
  data_retorno_afastamento: null,
  tipo_vaga_ocupada: "VAGA_DEFINITIVA",
  realocado: false,
  lotacao_codigo_eol: "123.456.7",
  lotacao_tipo_ue: "EMEF",
  lotacao_dre: "DRE Butantã",
  lotacao_nome_ue: "EMEF Exemplo",
  tipo_lotacao: "DEFINITIVA",
  exercicio_codigo_eol: "123.456.7",
  exercicio_tipo_ue: "EMEF",
  exercicio_dre: "DRE Butantã",
  exercicio_nome_ue: "EMEF Exemplo",
  readaptacao_tipo_laudo: "",
  readaptacao_atividade: "",
  classificacao_geral: "10",
  classificacao_nna: "",
  classificacao_pcd: "",
  data_convocacao: "2023-02-14",
  data_escolha: "2023-03-14",
  data_nomeacao: "2023-04-14",
  data_encerramento_vinculo: "2023-12-01",
  liminar: false,
  remocao: false,
};

describe("mapearServidorAtivo", () => {
  it("carrega as datas de concurso e encerramento a partir do cadastro", () => {
    const form = converterServidorAtivoEmForm(SERVIDOR);

    expect(form.dataConvocacao?.format("YYYY-MM-DD")).toBe("2023-02-14");
    expect(form.dataEscolha?.format("YYYY-MM-DD")).toBe("2023-03-14");
    expect(form.dataNomeacao?.format("YYYY-MM-DD")).toBe("2023-04-14");
    expect(form.dataEncerramentoVinculo?.format("YYYY-MM-DD")).toBe(
      "2023-12-01",
    );
  });

  it("envia as datas de concurso e de encerramento no payload editavel", () => {
    const form = converterServidorAtivoEmForm(SERVIDOR);
    const payload = prepararCamposEditaveisParaEnvio(form);

    expect(payload.data_convocacao).toBe("2023-02-14");
    expect(payload.data_escolha).toBe("2023-03-14");
    expect(payload.data_nomeacao).toBe("2023-04-14");
    expect(payload.data_encerramento_vinculo).toBe("2023-12-01");
  });

  it("inclui no PATCH so as datas que mudaram", () => {
    const form = converterServidorAtivoEmForm(SERVIDOR);
    const originais = prepararCamposEditaveisParaEnvio(form);

    form.dataConvocacao = dayjs("2023-05-01");
    form.dataNomeacao = dayjs("2023-06-01");
    form.dataEncerramentoVinculo = dayjs("2023-12-31");

    const alterados = apenasCamposAlterados(
      originais,
      prepararCamposEditaveisParaEnvio(form),
    );

    expect(alterados).toEqual({
      data_convocacao: "2023-05-01",
      data_nomeacao: "2023-06-01",
      data_encerramento_vinculo: "2023-12-31",
    });
    expect(alterados).not.toHaveProperty("data_escolha");
  });

  it("usa dataEscolha como fonte de data_escolha no envio", () => {
    const form = converterServidorAtivoEmForm(SERVIDOR);
    form.dataEscolha = dayjs("2023-07-15");
    form.dataEncerramentoVinculo = dayjs("2023-01-01");

    const payload = prepararCamposEditaveisParaEnvio(form);

    expect(payload.data_escolha).toBe("2023-07-15");
    expect(payload.data_encerramento_vinculo).toBe("2023-01-01");
  });

  it("marca o perfil como vacanciado quando o PATCH leva a data de encerramento", () => {
    expect(
      perfilVaiFicarVacanciado({ data_encerramento_vinculo: "2026-04-01" }),
    ).toBe(true);
    expect(perfilVaiFicarVacanciado({ liminar: true })).toBe(false);
    expect(
      perfilVaiFicarVacanciado({ data_encerramento_vinculo: null }),
    ).toBe(false);
  });
});
