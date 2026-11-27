import { useCallback } from "react";
import { CabecalhoPagina } from "@/componentes/CabecalhoPagina";
import { useExportarXlsx } from "@/hooks/useExportarXlsx";
import { useNotificacao } from "@/hooks/useNotificacao";
import { ConteudoPagina } from "@/estilos";
import { CardFormFiltrosServidores } from "./componentes/CardFormFiltrosServidores";
import { CardServidoresSemResultados } from "./componentes/CardServidoresSemResultados";
import { CardTabelaServidores } from "./componentes/CardTabelaServidores";
import { PainelMaisDetalhes } from "./componentes/PainelMaisDetalhes";
import { PainelPersonalizarColunas } from "./componentes/PainelPersonalizarColunas";
import { COLUNAS_TABELA_SERVIDORES } from "./dados/dadosEstaticos";
import { useColunasServidores } from "./hooks/useColunasServidores";
import { useServidoresAtivos } from "./hooks/useServidoresAtivos";

export function ServidoresAtivos() {
  const estado = useServidoresAtivos();
  const colunas = useColunasServidores();
  const { exportarXlsx, exportando } = useExportarXlsx();
  const notificacao = useNotificacao();

  const aoExportarRelatorio = useCallback(async () => {
    try {
      const exportou = await exportarXlsx(
        estado.servidores,
        COLUNAS_TABELA_SERVIDORES,
        "relatorio-banco-servidores",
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
  }, [estado.servidores, exportarXlsx, notificacao]);

  return (
    <>
      <CabecalhoPagina titulo="Banco de servidores" />
      <ConteudoPagina>
        <CardFormFiltrosServidores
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
            exportando={exportando}
            aoExportar={aoExportarRelatorio}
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

export default ServidoresAtivos;
