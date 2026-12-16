import dayjs, { type Dayjs } from "dayjs";
import type { ServidorAtivo } from "@/servicos/recursos/servidores";
import { formatarCpf, formatarRf } from "@/utilitarios/formatadores";
import type { AbaUnidade, ServidorCadastro } from "./dadosEstaticos";

export const TRACO_QUANDO_VAZIO = "-";

export function valorParaTela(valor?: string | null): string {
  const texto = valor?.trim();
  return texto ? texto : TRACO_QUANDO_VAZIO;
}

function lerDataDoCadastro(valor?: string | null): Dayjs | null {
  if (!valor) return null;
  const data = dayjs(valor);
  return data.isValid() ? data : null;
}

function dataParaEnvio(valor: Dayjs | null): string | null {
  return valor ? valor.format("YYYY-MM-DD") : null;
}

export interface FormularioServidorAtivo {
  servidor: ServidorCadastro;
  registroFuncional: string;
  cl: string;
  vinculo: string;
  cpf: string;
  cargoAtual: string;
  codigoCargo: string;
  situacaoCargoBase: string;
  atividade: string;
  tipoVaga: string;
  dataRetorno: Dayjs | null;
  realocado: boolean;
  abaUnidade: AbaUnidade;
  lotacao: {
    codigoEol: string;
    tipo: string;
    dre: string;
    nomeUnidade: string;
  };
  exercicio: {
    codigoEol: string;
    tipo: string;
    dre: string;
    nomeUnidade: string;
  };
  tipoLotacao: string;
  classificacaoGeral: string;
  classificacaoNna: string;
  classificacaoPcd: string;
  dataConvocacao: Dayjs | null;
  dataEscolhaConcurso: Dayjs | null;
  dataNomeacao: Dayjs | null;
  liminar: boolean;
  remocao: boolean;
  tipoLaudo: string;
  atividadeReadaptacao: string;
  dataEscolhaEncerramento: Dayjs | null;
}

export function converterServidorAtivoEmFormulario(
  dados: ServidorAtivo,
): FormularioServidorAtivo {
  return {
    servidor: {
      nome: valorParaTela(dados.nome),
      situacao: "Ativo",
      complemento: "Cadastro funcional individual",
      registroFuncional: formatarRf(dados.registro_funcional),
      cpf: formatarCpf(dados.cpf),
      cargoAtual: valorParaTela(dados.cargo_atual),
      codigoCargo: valorParaTela(dados.codigo_cargo),
    },
    registroFuncional: formatarRf(dados.registro_funcional),
    cl: valorParaTela(dados.cl),
    vinculo: valorParaTela(dados.vinculo),
    cpf: formatarCpf(dados.cpf),
    cargoAtual: valorParaTela(dados.cargo_atual),
    codigoCargo: valorParaTela(dados.codigo_cargo),
    situacaoCargoBase: dados.situacao_funcional,
    atividade: dados.atividade,
    tipoVaga: dados.tipo_vaga_ocupada,
    dataRetorno: lerDataDoCadastro(dados.data_retorno_afastamento),
    realocado: dados.realocado,
    abaUnidade: "lotacao",
    lotacao: {
      codigoEol: valorParaTela(dados.lotacao_codigo_eol),
      tipo: valorParaTela(dados.lotacao_tipo_ue),
      dre: valorParaTela(dados.lotacao_dre),
      nomeUnidade: valorParaTela(dados.lotacao_nome_ue),
    },
    exercicio: {
      codigoEol: valorParaTela(dados.exercicio_codigo_eol),
      tipo: valorParaTela(dados.exercicio_tipo_ue),
      dre: valorParaTela(dados.exercicio_dre),
      nomeUnidade: valorParaTela(dados.exercicio_nome_ue),
    },
    tipoLotacao: dados.tipo_lotacao,
    classificacaoGeral: valorParaTela(dados.classificacao_geral),
    classificacaoNna: valorParaTela(dados.classificacao_nna),
    classificacaoPcd: valorParaTela(dados.classificacao_pcd),
    dataConvocacao: lerDataDoCadastro(dados.data_convocacao),
    dataEscolhaConcurso: lerDataDoCadastro(dados.data_escolha),
    dataNomeacao: lerDataDoCadastro(dados.data_nomeacao),
    liminar: dados.liminar,
    remocao: dados.remocao,
    tipoLaudo: dados.readaptacao_tipo_laudo,
    atividadeReadaptacao: dados.readaptacao_atividade,
    dataEscolhaEncerramento: lerDataDoCadastro(dados.data_escolha),
  };
}

export function prepararCamposEditaveisParaEnvio(
  formulario: FormularioServidorAtivo,
): Record<string, string | boolean | null> {
  return {
    situacao_funcional: formulario.situacaoCargoBase,
    atividade: formulario.atividade,
    tipo_vaga_ocupada: formulario.tipoVaga,
    data_retorno_afastamento: dataParaEnvio(formulario.dataRetorno),
    realocado: formulario.realocado,
    tipo_lotacao: formulario.tipoLotacao,
    liminar: formulario.liminar,
    remocao: formulario.remocao,
    readaptacao_tipo_laudo: formulario.tipoLaudo,
    readaptacao_atividade: formulario.atividadeReadaptacao,
    data_convocacao: dataParaEnvio(formulario.dataConvocacao),
    data_escolha: dataParaEnvio(formulario.dataEscolhaConcurso),
    data_nomeacao: dataParaEnvio(formulario.dataNomeacao),
  };
}

export function apenasCamposAlterados(
  valoresOriginais: Record<string, string | boolean | null>,
  valoresAtuais: Record<string, string | boolean | null>,
): Record<string, string | boolean | null> {
  const alterados: Record<string, string | boolean | null> = {};
  for (const campo of Object.keys(valoresAtuais)) {
    if (valoresAtuais[campo] !== valoresOriginais[campo]) {
      alterados[campo] = valoresAtuais[campo];
    }
  }
  return alterados;
}
