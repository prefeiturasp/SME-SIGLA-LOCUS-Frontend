import dayjs from "dayjs";
import type { FormularioServidorAtivo } from "@/paginas/AtualizacaoServidorRF/dados/mapearServidorAtivo";

/** Fallback local enquanto Vacância não tem detalhe integrado no backend. */
export function montarFormularioVacancia(rf: string): FormularioServidorAtivo {
  const registro = rf || "123.456.7";

  return {
    servidor: {
      nome: "Gabriel Nascimento Arantes",
      situacao: "Vacanciado",
      complemento: "Cadastro funcional individual",
      registroFuncional: registro,
      cpf: "123.456.789-10",
      cargoAtual: "Professor de Educação Infantil e Ensino Fundamental I",
      codigoCargo: "1234",
    },
    registroFuncional: registro,
    cl: "01",
    vinculo: "01",
    cpf: "123.456.789-10",
    cargoAtual: "Professor de Educação Infantil e Ensino Fundamental I",
    codigoCargo: "1234",
    situacaoCargoBase: "ENCERRADO",
    atividade: "REGÊNCIA",
    tipoVaga: "VAGA_DEFINITIVA",
    dataRetorno: null,
    realocado: false,
    abaUnidade: "lotacao",
    lotacao: {
      codigoEol: "123.456.7",
      tipo: "EMEF",
      dre: "DRE Butantã",
      nomeUnidade: "EMEF Alípio Correa Neto, Prof.",
    },
    exercicio: {
      codigoEol: "123.456.7",
      tipo: "EMEF",
      dre: "DRE Butantã",
      nomeUnidade: "EMEF Alípio Correa Neto, Prof.",
    },
    tipoLotacao: "DEFINITIVA",
    classificacaoGeral: "142",
    classificacaoNna: "",
    classificacaoPcd: "",
    dataConvocacao: dayjs("2021-02-12"),
    dataEscolhaConcurso: dayjs("2021-02-22"),
    dataNomeacao: dayjs("2021-03-08"),
    liminar: false,
    remocao: false,
    tipoLaudo: "",
    atividadeReadaptacao: "",
    dataEscolhaEncerramento: dayjs("2021-02-22"),
  };
}
