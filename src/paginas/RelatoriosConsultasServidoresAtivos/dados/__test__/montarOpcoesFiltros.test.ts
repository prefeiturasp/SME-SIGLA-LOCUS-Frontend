import {
  servidorRelatorioAtivo,
  servidorRelatorioAtivoDois,
} from "@/testes/mockRelatorioServidores";
import { montarOpcoesFiltros, unidadesDaDre } from "../montarOpcoesFiltros";

describe("montarOpcoesFiltros", () => {
  it("monta DRE, cargo e unidade a partir dos servidores", () => {
    const opcoes = montarOpcoesFiltros([
      servidorRelatorioAtivo,
      servidorRelatorioAtivoDois,
    ]);

    expect(opcoes.dre.map((item) => item.value)).toEqual([
      "DRE Butantã",
      "DRE Itaquera",
    ]);
    expect(opcoes.cargoAtual).toEqual([
      {
        value: "1001",
        label: "1001 - PROFESSOR DE EDUCACAO INFANTIL",
      },
    ]);
    expect(unidadesDaDre(opcoes.unidadeEducacional, "DRE Butantã")).toEqual([
      { value: "326236", label: "EMEI Rio Pequeno" },
    ]);
  });
});
