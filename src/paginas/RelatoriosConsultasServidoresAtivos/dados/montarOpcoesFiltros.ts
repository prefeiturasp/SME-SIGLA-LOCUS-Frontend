import type { OpcaoSelecao } from "@/servicos/recursos/unidadesEducacionais/tipos";
import type { ServidorAtivo } from "@/servicos/recursos/servidores";
import type { OpcoesFiltrosConsulta, UnidadeFiltroServidor } from "../type";

function ordenarPorRotulo(opcoes: OpcaoSelecao[]): OpcaoSelecao[] {
  return [...opcoes].sort((a, b) => a.label.localeCompare(b.label, "pt-BR"));
}

export function montarOpcoesFiltros(
  servidores: readonly ServidorAtivo[],
): OpcoesFiltrosConsulta {
  const dres = new Map<string, OpcaoSelecao>();
  const cargos = new Map<string, OpcaoSelecao>();
  const unidades = new Map<string, UnidadeFiltroServidor>();

  servidores.forEach((servidor) => {
    const dre = servidor.lotacao_dre.trim();
    if (dre) {
      dres.set(dre, { value: dre, label: dre });
    }

    const codigoCargo = servidor.codigo_cargo.trim();
    const nomeCargo = servidor.cargo_atual.trim();
    if (codigoCargo) {
      cargos.set(codigoCargo, {
        value: codigoCargo,
        label: nomeCargo ? `${codigoCargo} - ${nomeCargo}` : codigoCargo,
      });
    }

    const codigoUnidade = servidor.lotacao_codigo_eol.trim();
    const nomeUnidade = servidor.lotacao_nome_ue.trim();
    if (codigoUnidade && dre) {
      unidades.set(codigoUnidade, {
        value: codigoUnidade,
        label: nomeUnidade || codigoUnidade,
        dre,
      });
    }
  });

  return {
    dre: ordenarPorRotulo([...dres.values()]),
    cargoAtual: ordenarPorRotulo([...cargos.values()]),
    unidadeEducacional: [...unidades.values()].sort((a, b) =>
      a.label.localeCompare(b.label, "pt-BR"),
    ),
  };
}

export function unidadesDaDre(
  unidades: readonly UnidadeFiltroServidor[],
  dre?: string,
): OpcaoSelecao[] {
  if (!dre) return [];
  return unidades
    .filter((unidade) => unidade.dre === dre)
    .map(({ value, label }) => ({ value, label }));
}
