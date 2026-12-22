import type {
  ConsultaServidores,
  TipoBuscaServidores,
} from "@/servicos/recursos/servidores";
import { formatarCpf, somenteDigitos } from "@/utilitarios/formatadores";
import type { FiltrosServidores } from "../type";

function textoPreenchido(valor?: string): string | undefined {
  const texto = valor?.trim();
  return texto ? texto : undefined;
}

function rfParaConsulta(valor?: string): string | undefined {
  const texto = textoPreenchido(valor);
  if (!texto) return undefined;
  return somenteDigitos(texto) || texto;
}

function cpfParaConsulta(valor?: string): string | undefined {
  const texto = textoPreenchido(valor);
  if (!texto) return undefined;
  return formatarCpf(texto);
}

function liminarParaConsulta(valor?: string): boolean | undefined {
  if (valor === "sim") return true;
  if (valor === "nao") return false;
  return undefined;
}

export function statusDaConsulta(
  tipoBusca: TipoBuscaServidores,
): ConsultaServidores["status"] {
  return tipoBusca === "vacanciados" ? "VACANCIADO" : "ATIVO";
}

export function montarParametrosConsulta(
  tipoBusca: TipoBuscaServidores,
  filtros: FiltrosServidores,
  pagina?: number,
  tamanhoPagina?: number,
): ConsultaServidores {
  return {
    status: statusDaConsulta(tipoBusca),
    nome: textoPreenchido(filtros.nome),
    registro_funcional: rfParaConsulta(filtros.rf),
    cpf: cpfParaConsulta(filtros.cpf),
    lotacao_dre: textoPreenchido(filtros.dre),
    lotacao_codigo_eol: textoPreenchido(filtros.unidadeEducacional),
    codigo_cargo: textoPreenchido(filtros.cargoAtual),
    readaptacao_tipo_laudo: textoPreenchido(filtros.tipoLaudo),
    readaptacao_atividade: textoPreenchido(filtros.grupoAtividades),
    tipo_vaga_ocupada: textoPreenchido(filtros.tipoVaga),
    liminar: liminarParaConsulta(filtros.liminar),
    page: pagina,
    page_size: tamanhoPagina,
  };
}
