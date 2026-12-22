import { servidorRelatorioAtivo } from "@/testes/mockRelatorioServidores";
import {
  mapearServidorRelatorio,
  TRACO_QUANDO_VAZIO,
} from "../mapearServidorRelatorio";

describe("mapearServidorRelatorio", () => {
  it("monta a linha da tabela com cargo atual e datas formatadas", () => {
    const servidor = mapearServidorRelatorio(servidorRelatorioAtivo);

    expect(servidor.id).toBe("134397");
    expect(servidor.nome).toBe("Maria Silva Santos");
    expect(servidor.rf).toBe("134397");
    expect(servidor.cargoAtual).toBe("1001 - PROFESSOR DE EDUCACAO INFANTIL");
    expect(servidor.dataConvocacao).toBe("14/02/2023");
    expect(servidor.liminar).toBe("Sim");
    expect(servidor.lotacao).toBe("EMEI Rio Pequeno");
  });

  it("exibe traco nos campos nulos e nos que a API nao devolve", () => {
    const servidor = mapearServidorRelatorio({
      ...servidorRelatorioAtivo,
      cl: "",
      classificacao_pcd: "",
      data_retorno_afastamento: null,
      readaptacao_atividade: "",
    });

    expect(servidor.cl).toBe(TRACO_QUANDO_VAZIO);
    expect(servidor.classificacaoPcd).toBe(TRACO_QUANDO_VAZIO);
    expect(servidor.dataRetornoAfastamento).toBe(TRACO_QUANDO_VAZIO);
    expect(servidor.funcao).toBe(TRACO_QUANDO_VAZIO);
    expect(servidor.grupoAtividade).toBe(TRACO_QUANDO_VAZIO);
  });

  it("traduz o grupo de atividades da readaptacao", () => {
    const servidor = mapearServidorRelatorio(servidorRelatorioAtivo);

    expect(servidor.grupoAtividadesCodigo).toBe("DOCENTE");
    expect(servidor.grupoAtividade).toBe("Docente");
    expect(servidor.tipoLaudo).toBe("TEMPORÁRIO");
    expect(servidor.tipoVaga).toBe("VAGA_PRECÁRIA");
  });
});
