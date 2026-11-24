import { useMemo } from "react";
import { CabecalhoPagina } from "@/componentes/CabecalhoPagina";
import { ConteudoPagina } from "@/estilos";
import { CardFormFiltrosServidores } from "@/paginas/RelatoriosConsultasServidoresAtivos/componentes/CardFormFiltrosServidores";
import { CardServidoresSemResultados } from "@/paginas/RelatoriosConsultasServidoresAtivos/componentes/CardServidoresSemResultados";
import { CardTabelaServidores } from "@/paginas/RelatoriosConsultasServidoresAtivos/componentes/CardTabelaServidores";
import {
  CHAVES_COLUNAS_PADRAO,
  COLUNAS_TABELA_SERVIDORES,
} from "@/paginas/RelatoriosConsultasServidoresAtivos/dados/dadosEstaticos";
import { useServidoresAtivos } from "@/paginas/RelatoriosConsultasServidoresAtivos/hooks/useServidoresAtivos";
import { PainelMaisDetalhes } from "./componentes/PainelMaisDetalhes";

const DESCRICAO_FILTROS_VACANCIADOS =
  "Consulte as informações dos servidores com perfis vacanciados na SME. Se necessário, utilize os filtros para refinar a sua busca.";

const SEM_ACAO = () => undefined;

export function ServidoresVacanciados() {
  const estado = useServidoresAtivos();

  const colunasVisiveis = useMemo(
    () =>
      COLUNAS_TABELA_SERVIDORES.filter((coluna) =>
        CHAVES_COLUNAS_PADRAO.includes(coluna.chave),
      ),
    [],
  );

  return (
    <>
      <CabecalhoPagina titulo="Banco de servidores" />
      <ConteudoPagina>
        <CardFormFiltrosServidores
          descricao={DESCRICAO_FILTROS_VACANCIADOS}
          aoBuscar={estado.buscarServidores}
          aoLimpar={estado.limparFiltros}
        />
        {estado.buscaRealizada && estado.servidores.length === 0 ? (
          <CardServidoresSemResultados />
        ) : null}
        {estado.buscaRealizada && estado.servidores.length > 0 ? (
          <CardTabelaServidores
            servidores={estado.servidores}
            total={estado.totalServidores}
            colunasVisiveis={colunasVisiveis}
            aoPersonalizarColunas={SEM_ACAO}
            aoVerDetalhes={estado.abrirPainelDetalhes}
            aoExportar={SEM_ACAO}
          />
        ) : null}
      </ConteudoPagina>

      <PainelMaisDetalhes
        aberto={estado.painelDetalhesAberto}
        secoes={estado.detalhes}
        aoFechar={estado.fecharPainelDetalhes}
      />
    </>
  );
}

export default ServidoresVacanciados;
