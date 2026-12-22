import type { OpcaoSelecao } from "@/servicos/recursos/unidadesEducacionais/tipos";
import type { OpcoesFiltrosConsulta, UnidadeFiltroServidor } from "../type";

const NOMES_DRE = [
  "DRE Butantã",
  "DRE Campo Limpo",
  "DRE Capela do Socorro",
  "DRE Freguesia/Brasilândia",
  "DRE Guaianases",
  "DRE Ipiranga",
  "DRE Itaquera",
  "DRE Jaçanã/Tremembé",
  "DRE Penha",
  "DRE Pirituba/Jaraguá",
  "DRE Santo Amaro",
  "DRE São Mateus",
  "DRE São Miguel",
] as const;

export const opcoesDreFiltro: OpcaoSelecao[] = NOMES_DRE.map((nome) => ({
  value: nome,
  label: nome,
}));

export const opcoesCargoFiltro: OpcaoSelecao[] = [
  {
    value: "1001",
    label: "1001 - PROFESSOR DE EDUCACAO INFANTIL",
  },
];

export const opcoesUnidadeFiltro: UnidadeFiltroServidor[] = [
  { value: "400514", label: "CEI Parque Previdência", dre: "DRE Butantã" },
  { value: "326236", label: "EMEI Rio Pequeno", dre: "DRE Butantã" },
  { value: "309173", label: "CEI Capão Redondo", dre: "DRE Campo Limpo" },
  { value: "400274", label: "EMEI Jardim Mitsutani", dre: "DRE Campo Limpo" },
  {
    value: "400034",
    label: "EMEF Teotônio Vilela",
    dre: "DRE Capela do Socorro",
  },
  {
    value: "019532",
    label: "EMEF João Domingues Sampaio",
    dre: "DRE Freguesia/Brasilândia",
  },
  { value: "400163", label: "CEI Vila Yolanda", dre: "DRE Guaianases" },
  { value: "019520", label: "EMEI Antônio Bento", dre: "DRE Ipiranga" },
  { value: "093998", label: "EMEF Heliópolis", dre: "DRE Ipiranga" },
  { value: "400689", label: "EMEF José Bonifácio", dre: "DRE Itaquera" },
  { value: "019480", label: "EMEI Parque do Carmo", dre: "DRE Itaquera" },
  { value: "400305", label: "CEI Jardim Brasil", dre: "DRE Jaçanã/Tremembé" },
  { value: "308354", label: "EMEF Cangaíba", dre: "DRE Penha" },
  { value: "400302", label: "EMEI Vila Esperança", dre: "DRE Penha" },
  {
    value: "093971",
    label: "EMEF Rodrigues Alves",
    dre: "DRE Pirituba/Jaraguá",
  },
  { value: "091731", label: "EMEF Alípio Corrêa Neto", dre: "DRE Santo Amaro" },
  { value: "307788", label: "CEU EMEF São Mateus", dre: "DRE São Mateus" },
  { value: "091464", label: "EMEF Jardim Helena", dre: "DRE São Miguel" },
];

export const catalogoFiltrosServidores: OpcoesFiltrosConsulta = {
  dre: opcoesDreFiltro,
  cargoAtual: opcoesCargoFiltro,
  unidadeEducacional: opcoesUnidadeFiltro,
};
