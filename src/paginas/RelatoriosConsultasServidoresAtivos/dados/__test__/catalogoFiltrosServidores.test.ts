import { catalogoFiltrosServidores } from "../catalogoFiltrosServidores";
import { unidadesDaDre } from "../montarOpcoesFiltros";

describe("catalogoFiltrosServidores", () => {
  it("lista as DREs, o cargo e as unidades usadas no filtro", () => {
    expect(catalogoFiltrosServidores.dre.map((item) => item.value)).toEqual([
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
    ]);
    expect(catalogoFiltrosServidores.cargoAtual).toEqual([
      {
        value: "1001",
        label: "1001 - PROFESSOR DE EDUCACAO INFANTIL",
      },
    ]);
    expect(
      unidadesDaDre(catalogoFiltrosServidores.unidadeEducacional, "DRE Butantã"),
    ).toEqual([
      { value: "400514", label: "CEI Parque Previdência" },
      { value: "326236", label: "EMEI Rio Pequeno" },
    ]);
  });
});
