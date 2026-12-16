import AccessTimeOutlinedIcon from "@mui/icons-material/AccessTimeOutlined";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import { Alert, Button, Spin } from "antd";
import { useNavigate } from "react-router-dom";
import { CabecalhoPagina } from "@/componentes/CabecalhoPagina";
import { ConteudoPagina } from "@/estilos";
import { CAMINHOS } from "@/rotas/caminhos";
import { CardServidor } from "./componentes/CardServidor";
import { ListaInformacoesCadastro } from "./componentes/ListaInformacoesCadastro";
import { PainelHistoricoAtualizacoes } from "./componentes/PainelHistoricoAtualizacoes";
import { PainelRegistrarAtualizacao } from "./componentes/PainelRegistrarAtualizacao";
import { useDetalheServidor } from "./hooks/useDetalheServidor";
import { useRegistrarAtualizacao } from "./hooks/useRegistrarAtualizacao";

export function AtualizacaoServidorRF() {
  const navigate = useNavigate();
  const estado = useDetalheServidor();
  const atualizacao = useRegistrarAtualizacao();

  return (
    <>
      <CabecalhoPagina
        titulo="Atualização por registro funcional (RF)"
        descricao="Consulte ou atualize os dados funcionais de uma pessoa servidora."
        acoes={
          <>
            <Button
              type="default"
              onClick={() => navigate(CAMINHOS.cadastroAtualizacaoRF)}
            >
              Voltar
            </Button>
            <Button
              type="default"
              icon={<AddRoundedIcon fontSize="small" />}
              onClick={atualizacao.abrir}
            >
              Nova atualização
            </Button>
            <Button
              type="default"
              icon={<AccessTimeOutlinedIcon fontSize="small" />}
              onClick={estado.abrirPainelHistorico}
            >
              Histórico de atualizações
            </Button>
            <Button
              type="primary"
              loading={estado.salvando}
              disabled={estado.carregando || Boolean(estado.erroCarregamento)}
              onClick={() => void estado.salvar()}
            >
              Salvar
            </Button>
          </>
        }
      />

      <ConteudoPagina>
        {estado.erroCarregamento ? (
          <Alert
            type="error"
            showIcon
            message={estado.erroCarregamento}
            action={
              <Button size="small" onClick={estado.recarregar}>
                Tentar novamente
              </Button>
            }
          />
        ) : null}

        <Spin spinning={estado.carregando}>
          <CardServidor servidor={estado.servidor} />
          <ListaInformacoesCadastro estado={estado} />
        </Spin>
      </ConteudoPagina>

      <PainelRegistrarAtualizacao estado={atualizacao} />
      <PainelHistoricoAtualizacoes
        aberto={estado.painelHistoricoAberto}
        registros={estado.historico}
        aoFechar={estado.fecharPainelHistorico}
      />
    </>
  );
}

export default AtualizacaoServidorRF;
