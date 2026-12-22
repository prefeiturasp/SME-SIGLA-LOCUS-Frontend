import AccessTimeOutlinedIcon from "@mui/icons-material/AccessTimeOutlined";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import { Alert, Button, Spin } from "antd";
import { FormProvider } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { CabecalhoPagina } from "@/componentes/CabecalhoPagina";
import { ConteudoPagina } from "@/estilos";
import { CAMINHOS } from "@/rotas/caminhos";
import { CardServidor } from "./componentes/CardServidor";
import {
  ID_FORM_CADASTRO,
  ListaInformacoesCadastro,
} from "./componentes/ListaInformacoesCadastro";
import { PainelHistoricoAtualizacoes } from "./componentes/PainelHistoricoAtualizacoes";
import { PainelRegistrarAtualizacao } from "./componentes/PainelRegistrarAtualizacao";
import { useDetalheServidor } from "./hooks/useDetalheServidor";
import { useRegistrarAtualizacao } from "./hooks/useRegistrarAtualizacao";

export function AtualizacaoServidorRF() {
  const navigate = useNavigate();
  const {
    form,
    dadosServidor,
    carregando,
    erroCarregamento,
    abrirPainelHistorico,
    fecharPainelHistorico,
    historico,
    salvar,
    recarregar,
    painelHistoricoAberto,
    carregandoHistorico,
    erroHistorico,
    salvando,
    possuiAlteracoes,
    formPronto,
  } = useDetalheServidor();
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
              onClick={abrirPainelHistorico}
            >
              Histórico de atualizações
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              form={ID_FORM_CADASTRO}
              loading={salvando}
              disabled={
                carregando || Boolean(erroCarregamento) || !possuiAlteracoes
              }
            >
              Salvar
            </Button>
          </>
        }
      />

      <ConteudoPagina>
        {erroCarregamento ? (
          <Alert
            type="error"
            showIcon
            message={erroCarregamento}
            action={
              <Button size="small" onClick={recarregar}>
                Tentar novamente
              </Button>
            }
          />
        ) : null}

        <Spin spinning={carregando}>
          {dadosServidor ? (
            <>
              <CardServidor servidor={dadosServidor.servidor} />
              {formPronto ? (
                <FormProvider {...form}>
                  <ListaInformacoesCadastro aoSalvar={() => void salvar()} />
                </FormProvider>
              ) : null}
            </>
          ) : null}
        </Spin>
      </ConteudoPagina>

      <PainelRegistrarAtualizacao estado={atualizacao} />
      <PainelHistoricoAtualizacoes
        aberto={painelHistoricoAberto}
        registros={historico}
        carregando={carregandoHistorico}
        erro={erroHistorico}
        aoFechar={fecharPainelHistorico}
      />
    </>
  );
}

export default AtualizacaoServidorRF;
