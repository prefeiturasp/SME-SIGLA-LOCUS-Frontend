import dayjs from "dayjs";
import type { ServidorAtivo } from "@/servicos/recursos/servidores";
import {
  apenasCamposAlterados,
  converterServidorAtivoEmFormulario,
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
  liminar: false,
  remocao: false,
};

describe("mapearServidorAtivo", () => {
  it("carrega as datas de concurso e encerramento a partir do cadastro", () => {
    const formulario = converterServidorAtivoEmFormulario(SERVIDOR);

    expect(formulario.dataConvocacao?.format("YYYY-MM-DD")).toBe("2023-02-14");
    expect(formulario.dataEscolhaConcurso?.format("YYYY-MM-DD")).toBe(
      "2023-03-14",
    );
    expect(formulario.dataNomeacao?.format("YYYY-MM-DD")).toBe("2023-04-14");
    expect(formulario.dataEscolhaEncerramento?.format("YYYY-MM-DD")).toBe(
      "2023-03-14",
    );
  });

  it("envia as tres datas de concurso no payload editavel", () => {
    const formulario = converterServidorAtivoEmFormulario(SERVIDOR);
    const payload = prepararCamposEditaveisParaEnvio(formulario);

    expect(payload.data_convocacao).toBe("2023-02-14");
    expect(payload.data_escolha).toBe("2023-03-14");
    expect(payload.data_nomeacao).toBe("2023-04-14");
  });

  it("inclui no PATCH so as datas de concurso que mudaram", () => {
    const formulario = converterServidorAtivoEmFormulario(SERVIDOR);
    const originais = prepararCamposEditaveisParaEnvio(formulario);

    formulario.dataConvocacao = dayjs("2023-05-01");
    formulario.dataNomeacao = dayjs("2023-06-01");
    formulario.dataEscolhaEncerramento = dayjs("2023-12-31");

    const alterados = apenasCamposAlterados(
      originais,
      prepararCamposEditaveisParaEnvio(formulario),
    );

    expect(alterados).toEqual({
      data_convocacao: "2023-05-01",
      data_nomeacao: "2023-06-01",
    });
    expect(alterados).not.toHaveProperty("data_escolha");
  });

  it("usa dataEscolhaConcurso como fonte de data_escolha no envio", () => {
    const formulario = converterServidorAtivoEmFormulario(SERVIDOR);
    formulario.dataEscolhaConcurso = dayjs("2023-07-15");
    formulario.dataEscolhaEncerramento = dayjs("2023-01-01");

    const payload = prepararCamposEditaveisParaEnvio(formulario);

    expect(payload.data_escolha).toBe("2023-07-15");
  });
});
