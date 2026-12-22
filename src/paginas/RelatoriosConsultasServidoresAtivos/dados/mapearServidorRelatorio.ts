import dayjs from "dayjs";
import type { ServidorAtivo as ServidorApi } from "@/servicos/recursos/servidores";
import { formatarCpf, formatarRf } from "@/utilitarios/formatadores";
import { opcoesFiltrosServidores } from "./dadosEstaticos";
import type { ServidorAtivo } from "../type";

export const TRACO_QUANDO_VAZIO = "-";

export function valorParaTela(
  valor?: string | number | boolean | null,
): string {
  if (typeof valor === "boolean") return valor ? "Sim" : "Não";
  if (typeof valor === "number") return String(valor);
  const texto = valor?.trim();
  return texto ? texto : TRACO_QUANDO_VAZIO;
}

function dataParaTela(valor?: string | null): string {
  if (!valor) return TRACO_QUANDO_VAZIO;
  const data = dayjs(valor);
  return data.isValid() ? data.format("DD/MM/YYYY") : valorParaTela(valor);
}

function cargoParaTela(servidor: ServidorApi): string {
  const codigo = servidor.codigo_cargo.trim();
  const cargo = servidor.cargo_atual.trim();
  if (codigo && cargo) return `${codigo} - ${cargo}`;
  return valorParaTela(cargo || codigo);
}

function grupoParaTela(codigo: string): string {
  const valor = codigo.trim();
  if (!valor) return TRACO_QUANDO_VAZIO;
  return (
    opcoesFiltrosServidores.grupoAtividades.find(
      (opcao) => opcao.value === valor,
    )?.label ?? valor
  );
}

export function mapearServidorRelatorio(servidor: ServidorApi): ServidorAtivo {
  return {
    id: servidor.registro_funcional,
    nome: valorParaTela(servidor.nome),
    rf: valorParaTela(formatarRf(servidor.registro_funcional)),
    cpf: valorParaTela(formatarCpf(servidor.cpf)),
    cl: valorParaTela(servidor.cl),
    vinculo: valorParaTela(servidor.vinculo),
    cargoAtual: cargoParaTela(servidor),
    cargoAtualCodigo: servidor.codigo_cargo,
    funcao: TRACO_QUANDO_VAZIO,
    atividade: valorParaTela(servidor.atividade),
    classificacaoGeral: valorParaTela(servidor.classificacao_geral),
    classificacaoPcd: valorParaTela(servidor.classificacao_pcd),
    classificacaoNna: valorParaTela(servidor.classificacao_nna),
    dataConvocacao: dataParaTela(servidor.data_convocacao),
    dataEscolha: dataParaTela(servidor.data_escolha),
    dataRetornoAfastamento: dataParaTela(servidor.data_retorno_afastamento),
    grupoAtividade: grupoParaTela(servidor.readaptacao_atividade),
    grupoAtividadesCodigo: servidor.readaptacao_atividade,
    liminar: valorParaTela(servidor.liminar),
    liminarCodigo: servidor.liminar ? "sim" : "nao",
    localExercicio: valorParaTela(servidor.exercicio_nome_ue),
    lotacao: valorParaTela(servidor.lotacao_nome_ue),
    dre: valorParaTela(servidor.lotacao_dre),
    unidadeEducacional: servidor.lotacao_codigo_eol,
    tipoLaudo: valorParaTela(servidor.readaptacao_tipo_laudo),
    tipoVaga: valorParaTela(servidor.tipo_vaga_ocupada),
    tipoLotacao: valorParaTela(servidor.tipo_lotacao),
    codigoLotacao: valorParaTela(servidor.lotacao_codigo_eol),
    tipoUnidadeLotacao: valorParaTela(servidor.lotacao_tipo_ue),
    codigoExercicio: valorParaTela(servidor.exercicio_codigo_eol),
    dreExercicio: valorParaTela(servidor.exercicio_dre),
    tipoUnidadeExercicio: valorParaTela(servidor.exercicio_tipo_ue),
    dataNomeacao: dataParaTela(servidor.data_nomeacao),
    dataUltimaAtualizacao: dataParaTela(servidor.atualizado_em),
    motivoUltimaAtualizacao: TRACO_QUANDO_VAZIO,
  };
}
