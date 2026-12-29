import dayjs, { type Dayjs } from "dayjs";
import type { ServidorAtivo } from "@/servicos/recursos/servidores";
import { formatarCpf, formatarRf } from "@/utilitarios/formatadores";
import type { AbaUnidade, ServidorCadastro } from "./dadosEstaticos";

function lerDataDoCadastro(valor?: string | null): Dayjs | null {
  if (!valor) return null;
  const data = dayjs(valor);
  return data.isValid() ? data : null;
}

function dataParaEnvio(valor: Dayjs | null): string | null {
  return valor ? valor.format("YYYY-MM-DD") : null;
}

export interface FormServidorAtivo {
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
  dataEscolha: Dayjs | null;
  dataNomeacao: Dayjs | null;
  liminar: boolean;
  remocao: boolean;
  tipoLaudo: string;
  atividadeReadaptacao: string;
  dataEncerramentoVinculo: Dayjs | null;
}

export function converterServidorAtivoEmForm(
  dados: ServidorAtivo,
): FormServidorAtivo {
  return {
    servidor: {
      nome: dados.nome,
      situacao: "Ativo",
      complemento: "Cadastro funcional individual",
      registroFuncional: formatarRf(dados.registro_funcional),
      cpf: formatarCpf(dados.cpf),
      cargoAtual: dados.cargo_atual,
      codigoCargo: dados.codigo_cargo,
    },
    registroFuncional: formatarRf(dados.registro_funcional),
    cl: dados.cl,
    vinculo: dados.vinculo,
    cpf: formatarCpf(dados.cpf),
    cargoAtual: dados.cargo_atual,
    codigoCargo: dados.codigo_cargo,
    situacaoCargoBase: dados.situacao_funcional,
    atividade: dados.atividade,
    tipoVaga: dados.tipo_vaga_ocupada,
    dataRetorno: lerDataDoCadastro(dados.data_retorno_afastamento),
    realocado: dados.realocado,
    abaUnidade: "lotacao",
    lotacao: {
      codigoEol: dados.lotacao_codigo_eol,
      tipo: dados.lotacao_tipo_ue,
      dre: dados.lotacao_dre,
      nomeUnidade: dados.lotacao_nome_ue,
    },
    exercicio: {
      codigoEol: dados.exercicio_codigo_eol,
      tipo: dados.exercicio_tipo_ue,
      dre: dados.exercicio_dre,
      nomeUnidade: dados.exercicio_nome_ue,
    },
    tipoLotacao: dados.tipo_lotacao,
    classificacaoGeral: dados.classificacao_geral,
    classificacaoNna: dados.classificacao_nna,
    classificacaoPcd: dados.classificacao_pcd,
    dataConvocacao: lerDataDoCadastro(dados.data_convocacao),
    dataEscolha: lerDataDoCadastro(dados.data_escolha),
    dataNomeacao: lerDataDoCadastro(dados.data_nomeacao),
    liminar: dados.liminar,
    remocao: dados.remocao,
    tipoLaudo: dados.readaptacao_tipo_laudo,
    atividadeReadaptacao: dados.readaptacao_atividade,
    dataEncerramentoVinculo: lerDataDoCadastro(dados.data_encerramento_vinculo),
  };
}

export function prepararCamposEditaveisParaEnvio(
  form: FormServidorAtivo,
): Record<string, string | boolean | null> {
  return {
    situacao_funcional: form.situacaoCargoBase,
    atividade: form.atividade,
    tipo_vaga_ocupada: form.tipoVaga,
    data_retorno_afastamento: dataParaEnvio(form.dataRetorno),
    realocado: form.realocado,
    tipo_lotacao: form.tipoLotacao,
    liminar: form.liminar,
    remocao: form.remocao,
    readaptacao_tipo_laudo: form.tipoLaudo,
    readaptacao_atividade: form.atividadeReadaptacao,
    data_convocacao: dataParaEnvio(form.dataConvocacao),
    data_escolha: dataParaEnvio(form.dataEscolha),
    data_nomeacao: dataParaEnvio(form.dataNomeacao),
    data_encerramento_vinculo: dataParaEnvio(form.dataEncerramentoVinculo),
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

/** PATCH com data de encerramento em servidor ativo vacancia o perfil. */
export function perfilVaiFicarVacanciado(
  camposAlterados: Record<string, string | boolean | null>,
): boolean {
  const dataEncerramento = camposAlterados.data_encerramento_vinculo;
  return typeof dataEncerramento === "string" && dataEncerramento.length > 0;
}
