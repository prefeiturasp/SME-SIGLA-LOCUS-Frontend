import {
  opcoesFiltrosServidores,
  SEM_RETORNO_AFASTAMENTO,
} from "./dadosEstaticos";
import type { SecaoDetalheServidor, ServidorAtivo } from "../type";
import { TRACO_QUANDO_VAZIO, valorParaTela } from "./mapearServidorRelatorio";

function rotuloOpcao(
  opcoes: readonly { value: string; label: string }[],
  valor: string,
): string {
  if (!valor || valor === TRACO_QUANDO_VAZIO) return TRACO_QUANDO_VAZIO;
  return opcoes.find((opcao) => opcao.value === valor)?.label ?? valor;
}

function retornoAfastamentoParaTela(valor: string): string {
  if (!valor || valor === TRACO_QUANDO_VAZIO) return TRACO_QUANDO_VAZIO;
  if (valor === SEM_RETORNO_AFASTAMENTO) return "Sem afastamento registrado";
  return valor;
}

export function montarDetalhesServidor(
  servidor: ServidorAtivo,
  rotuloCargo = "Cargo atual",
): SecaoDetalheServidor[] {
  const dre = rotuloOpcao(opcoesFiltrosServidores.dre, servidor.dre);
  const dreExercicio = rotuloOpcao(
    opcoesFiltrosServidores.dre,
    servidor.dreExercicio,
  );

  return [
    {
      titulo: "Identificação do servidor",
      descricao:
        "Informações que permitem identificar a pessoa e localizar seu registro.",
      campos: [
        { rotulo: "Nome completo", valor: valorParaTela(servidor.nome) },
        { rotulo: "R.F", valor: valorParaTela(servidor.rf) },
        { rotulo: "CPF", valor: valorParaTela(servidor.cpf) },
      ],
    },
    {
      titulo: "Vínculo funcional",
      descricao:
        "Informações sobre o vínculo administrativo do servidor e seu cargo.",
      campos: [
        { rotulo: "Vínculo", valor: valorParaTela(servidor.vinculo) },
        { rotulo: "CL", valor: valorParaTela(servidor.cl) },
        { rotulo: rotuloCargo, valor: valorParaTela(servidor.cargoAtual) },
        { rotulo: "Função", valor: valorParaTela(servidor.funcao) },
      ],
    },
    {
      titulo: "Lotação",
      descricao:
        "Permite identificar a unidade à qual o servidor está vinculado.",
      campos: [
        { rotulo: "Código", valor: valorParaTela(servidor.codigoLotacao) },
        {
          rotulo: "Tipo de lotação",
          valor: valorParaTela(servidor.tipoLotacao),
        },
        { rotulo: "DRE", valor: dre },
        { rotulo: "UE", valor: valorParaTela(servidor.lotacao) },
        {
          rotulo: "Tipo da unidade",
          valor: valorParaTela(servidor.tipoUnidadeLotacao),
        },
      ],
    },
    {
      titulo: "Local de exercício",
      descricao:
        "Permite identificar a unidade onde o servidor exerce suas atividades.",
      campos: [
        { rotulo: "Código", valor: valorParaTela(servidor.codigoExercicio) },
        { rotulo: "DRE", valor: dreExercicio },
        { rotulo: "UE", valor: valorParaTela(servidor.localExercicio) },
        {
          rotulo: "Tipo da unidade",
          valor: valorParaTela(servidor.tipoUnidadeExercicio),
        },
      ],
    },
    {
      titulo: "Atuação profissional",
      descricao:
        "Informações que caracterizam a atividade desempenhada pelo servidor.",
      campos: [
        {
          rotulo: "Grupo de atividade",
          valor: valorParaTela(servidor.grupoAtividade),
        },
        { rotulo: "Atividade", valor: valorParaTela(servidor.atividade) },
      ],
    },
    {
      titulo: "Classificação e condições do vínculo",
      descricao:
        "Informações complementares que podem influenciar a situação funcional do servidor.",
      campos: [
        {
          rotulo: "Classificação geral",
          valor: valorParaTela(servidor.classificacaoGeral),
        },
        {
          rotulo: "Classificação PCD",
          valor: valorParaTela(servidor.classificacaoPcd),
        },
        {
          rotulo: "Classificação NNA",
          valor: valorParaTela(servidor.classificacaoNna),
        },
        {
          rotulo: "Tipo de vaga",
          valor: rotuloOpcao(
            opcoesFiltrosServidores.tipoVaga,
            servidor.tipoVaga,
          ),
        },
        { rotulo: "Liminar", valor: valorParaTela(servidor.liminar) },
        {
          rotulo: "Tipo de laudo",
          valor: rotuloOpcao(
            opcoesFiltrosServidores.tipoLaudo,
            servidor.tipoLaudo,
          ),
        },
      ],
    },
    {
      titulo: "Ingresso e movimentação funcional",
      descricao: "Informações sobre as etapas de ingresso do servidor.",
      campos: [
        {
          rotulo: "Data da convocação",
          valor: valorParaTela(servidor.dataConvocacao),
        },
        {
          rotulo: "Data da escolha",
          valor: valorParaTela(servidor.dataEscolha),
        },
        {
          rotulo: "Data da nomeação",
          valor: valorParaTela(servidor.dataNomeacao),
        },
      ],
    },
    {
      titulo: "Atualização cadastral e afastamento",
      descricao:
        "O motivo da última atualização é um dado de histórico cadastral; já o retorno do afastamento está relacionado à situação funcional.",
      campos: [
        {
          rotulo: "Retorno do afastamento",
          valor: retornoAfastamentoParaTela(servidor.dataRetornoAfastamento),
        },
        {
          rotulo: "Data da última atualização",
          valor: valorParaTela(servidor.dataUltimaAtualizacao),
        },
        {
          rotulo: "Motivo da última atualização",
          valor: valorParaTela(servidor.motivoUltimaAtualizacao),
        },
      ],
    },
  ];
}
