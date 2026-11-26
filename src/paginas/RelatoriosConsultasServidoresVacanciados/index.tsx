import { CabecalhoPagina } from "@/componentes/CabecalhoPagina";
import { ConteudoPagina } from "@/estilos";
import { CardFormFiltrosServidores } from "@/paginas/RelatoriosConsultasServidoresAtivos/componentes/CardFormFiltrosServidores";
import { CardServidoresSemResultados } from "@/paginas/RelatoriosConsultasServidoresAtivos/componentes/CardServidoresSemResultados";
import { CardTabelaServidores } from "@/paginas/RelatoriosConsultasServidoresAtivos/componentes/CardTabelaServidores";
import { PainelPersonalizarColunas } from "@/paginas/RelatoriosConsultasServidoresAtivos/componentes/PainelPersonalizarColunas";
import { useColunasServidores } from "@/paginas/RelatoriosConsultasServidoresAtivos/hooks/useColunasServidores";
import { useServidoresAtivos } from "@/paginas/RelatoriosConsultasServidoresAtivos/hooks/useServidoresAtivos";
import { PainelMaisDetalhes } from "./componentes/PainelMaisDetalhes";

const DESCRICAO_FILTROS_VACANCIADOS =
  "Consulte as informações dos servidores com perfis vacanciados na SME. Se necessário, utilize os filtros para refinar a sua busca.";

const SEM_ACAO = () => undefined;

export function ServidoresVacanciados() {
  const estado = useServidoresAtivos();
  const colunas = useColunasServidores();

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
            colunasVisiveis={colunas.colunasVisiveis}
            aoPersonalizarColunas={colunas.abrirPainel}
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

      <PainelPersonalizarColunas
        aberto={colunas.painelAberto}
        colunas={colunas.colunas}
        selecao={colunas.selecao}
        limite={colunas.limite}
        exibirAlertaLimite={colunas.alertaLimite}
        aoAlternar={colunas.alternarColuna}
        aoSalvar={colunas.salvar}
        aoFechar={colunas.fecharPainel}
      />
    </>
  );
}

export default ServidoresVacanciados;
