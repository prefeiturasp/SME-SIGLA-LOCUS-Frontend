import { useCallback } from "react";
import { Alert, Spin } from "antd";
import { CabecalhoPagina } from "@/componentes/CabecalhoPagina";
import { useExportarXlsx } from "@/hooks/useExportarXlsx";
import { useNotificacao } from "@/hooks/useNotificacao";
import { ConteudoPagina } from "@/estilos";
import { CardFormFiltrosServidores } from "@/paginas/RelatoriosConsultasServidoresAtivos/componentes/CardFormFiltrosServidores";
import { CardServidoresSemResultados } from "@/paginas/RelatoriosConsultasServidoresAtivos/componentes/CardServidoresSemResultados";
import { CardTabelaServidores } from "@/paginas/RelatoriosConsultasServidoresAtivos/componentes/CardTabelaServidores";
import { PainelPersonalizarColunas } from "@/paginas/RelatoriosConsultasServidoresAtivos/componentes/PainelPersonalizarColunas";
import { COLUNAS_TABELA_SERVIDORES_VACANCIADOS } from "@/paginas/RelatoriosConsultasServidoresAtivos/dados/dadosEstaticos";
import { useColunasServidores } from "@/paginas/RelatoriosConsultasServidoresAtivos/hooks/useColunasServidores";
import { useServidoresAtivos } from "@/paginas/RelatoriosConsultasServidoresAtivos/hooks/useServidoresAtivos";
import { PainelMaisDetalhes } from "./componentes/PainelMaisDetalhes";

const DESCRICAO_FILTROS_VACANCIADOS =
  "Consulte as informações dos servidores com perfis vacanciados na SME. Se necessário, utilize os filtros para refinar a sua busca.";

export function ServidoresVacanciados() {
  const estado = useServidoresAtivos("vacanciados");
  const colunas = useColunasServidores(COLUNAS_TABELA_SERVIDORES_VACANCIADOS);
  const { exportarXlsx, exportando } = useExportarXlsx();
  const notificacao = useNotificacao();

  const aoExportarRelatorio = useCallback(async () => {
    try {
      const servidores = await estado.obterServidoresParaExportacao();
      const exportou = await exportarXlsx(
        servidores,
        colunas.colunasVisiveis,
        "relatorio-servidores-vacanciados",
      );
      if (!exportou) return;

      notificacao.sucesso({
        titulo: "Sucesso!",
        texto: "O relatório foi baixado.",
      });
    } catch {
      notificacao.erro({
        titulo: "Erro!",
        texto:
          "Não conseguimos baixar o relatório. Por favor, tente novamente!",
      });
    }
  }, [colunas.colunasVisiveis, estado, exportarXlsx, notificacao]);

  const mostrarTabela =
    estado.buscaRealizada &&
    (estado.servidores.length > 0 || estado.carregando);
  const mostrarVazio =
    estado.buscaRealizada &&
    !estado.carregando &&
    !estado.erroListagem &&
    estado.servidores.length === 0;

  return (
    <>
      <CabecalhoPagina titulo="Banco de servidores" />
      <ConteudoPagina>
        <CardFormFiltrosServidores
          descricao={DESCRICAO_FILTROS_VACANCIADOS}
          rotuloCargo="Último cargo"
          aoBuscar={estado.buscarServidores}
          aoLimpar={estado.limparFiltros}
          opcoesDre={estado.opcoesDre}
          opcoesCargo={estado.opcoesCargo}
          opcoesUnidade={estado.opcoesUnidade}
          errosValidacao={estado.errosValidacao}
        />
        {estado.erroListagem ? (
          <Alert type="error" showIcon message={estado.erroListagem} />
        ) : null}
        {estado.buscaRealizada &&
        estado.carregando &&
        estado.servidores.length === 0 ? (
          <Spin spinning />
        ) : null}
        {mostrarVazio ? <CardServidoresSemResultados /> : null}
        {mostrarTabela ? (
          <CardTabelaServidores
            servidores={estado.servidores}
            total={estado.totalServidores}
            paginaAtual={estado.paginaAtual}
            tamanhoPagina={estado.tamanhoPagina}
            carregando={estado.carregando}
            colunasVisiveis={colunas.colunasVisiveis}
            aoPersonalizarColunas={colunas.abrirPainel}
            aoVerDetalhes={estado.abrirPainelDetalhes}
            aoMudarPagina={estado.mudarPagina}
            exportando={exportando}
            aoExportar={aoExportarRelatorio}
          />
        ) : null}
      </ConteudoPagina>

      <PainelMaisDetalhes
        aberto={estado.painelDetalhesAberto}
        secoes={estado.detalhes}
        carregando={estado.carregandoDetalhes}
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
