import { useMemo } from "react";
import FileUploadOutlinedIcon from "@mui/icons-material/FileUploadOutlined";
import TuneIcon from "@mui/icons-material/Tune";
import { Button, Card, Flex, Table, Tooltip } from "antd";
import type { ColumnsType } from "antd/es/table";
import { CabecalhoSecao } from "@/componentes/CabecalhoSecao";
import { criarPaginacaoPadrao } from "@/estilos";
import { TAMANHO_PAGINA_SERVIDORES } from "../dados/dadosEstaticos";
import type {
  CardTabelaServidoresProps,
  DefinicaoColunaServidor,
  ServidorAtivo,
} from "../type";
import { TabelaServidores } from "../Estilos";

const LARGURA_SUBCOLUNA = 80;

function criarColuna(
  coluna: DefinicaoColunaServidor,
): ColumnsType<ServidorAtivo>[number] {
  if (coluna.subcolunas) {
    return {
      title: coluna.titulo,
      key: coluna.chave,
      children: coluna.subcolunas.map((subcoluna) => ({
        title: subcoluna.titulo,
        dataIndex: subcoluna.chave,
        key: subcoluna.chave,
        width: LARGURA_SUBCOLUNA,
      })),
    };
  }

  return {
    title: coluna.titulo,
    dataIndex: coluna.chave,
    key: coluna.chave,
    fixed: coluna.fixa ? "left" : undefined,
    ellipsis: true,
  };
}

export function CardTabelaServidores({
  servidores,
  total,
  paginaAtual = 1,
  tamanhoPagina = TAMANHO_PAGINA_SERVIDORES,
  carregando = false,
  colunasVisiveis,
  aoPersonalizarColunas,
  aoVerDetalhes,
  aoMudarPagina,
  exportando = false,
  aoExportar,
}: CardTabelaServidoresProps) {
  const colunasTabela = useMemo<ColumnsType<ServidorAtivo>>(() => {
    return [
      ...colunasVisiveis.map(criarColuna),
      {
        title: "",
        key: "acoes",
        fixed: "right",
        width: 150,
        render: (_, servidor) => (
          <Button type="default" onClick={() => aoVerDetalhes(servidor)}>
            Mais detalhes
          </Button>
        ),
      },
    ];
  }, [aoVerDetalhes, colunasVisiveis]);

  return (
    <Card>
      <CabecalhoSecao
        titulo="Filtrar servidores"
        descricao="A lista reúne os servidores que correspondem aos filtros aplicados. Para mais informações sobre um servidor, clique em 'Mais detalhes'."
        acao={
          <Flex gap="small">
            <Tooltip title="Personalizar colunas">
              <Button
                type="default"
                aria-label="Personalizar colunas"
                icon={<TuneIcon fontSize="small" />}
                onClick={aoPersonalizarColunas}
              />
            </Tooltip>
            <Button
              type="default"
              icon={<FileUploadOutlinedIcon fontSize="small" />}
              loading={exportando}
              onClick={aoExportar}
            >
              Exportar relatório
            </Button>
          </Flex>
        }
      />

      <TabelaServidores>
        <Table
          rowKey="id"
          columns={colunasTabela}
          dataSource={servidores}
          loading={carregando}
          scroll={{ x: true }}
          rowClassName={(_, indice) => (indice % 2 === 1 ? "linhaPar" : "")}
          pagination={{
            ...criarPaginacaoPadrao({
              total,
              pageSize: tamanhoPagina,
              paginaAtual,
              showSizeChanger: true,
            }),
            onChange: (pagina, pageSize) => {
              aoMudarPagina?.(pagina, pageSize ?? TAMANHO_PAGINA_SERVIDORES);
            },
          }}
        />
      </TabelaServidores>
    </Card>
  );
}

export default CardTabelaServidores;
