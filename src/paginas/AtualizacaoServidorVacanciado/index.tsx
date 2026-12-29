import AccessTimeOutlinedIcon from "@mui/icons-material/AccessTimeOutlined";
import ReplayOutlinedIcon from "@mui/icons-material/ReplayOutlined";
import { Alert, Button, Spin } from "antd";
import type { Dayjs } from "dayjs";
import { FormProvider } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import { CabecalhoPagina } from "@/componentes/CabecalhoPagina";
import { ModalBase } from "@/componentes/ModalBase";
import { ConteudoPagina } from "@/estilos";
import { CardServidor } from "@/paginas/AtualizacaoServidorRF/componentes/CardServidor";
import { ListaInformacoesCadastro } from "@/paginas/AtualizacaoServidorRF/componentes/ListaInformacoesCadastro";
import { PainelHistoricoAtualizacoes } from "@/paginas/AtualizacaoServidorRF/componentes/PainelHistoricoAtualizacoes";
import {
  CampoIdentificacao,
  RotuloCampo,
  ValorCampo,
} from "@/paginas/AtualizacaoServidorRF/Estilos";
import { useDetalheServidor } from "@/paginas/AtualizacaoServidorRF/hooks/useDetalheServidor";
import { CAMINHOS } from "@/rotas/caminhos";
import { useReativarPerfil } from "./hooks/useReativarPerfil";

const DATA_VAZIA = "00/00/0000";

function formatarDataVacancia(data: Dayjs | null) {
  return data ? data.format("DD/MM/YYYY") : DATA_VAZIA;
}

export function AtualizacaoServidorVacanciado() {
  const { rf = "" } = useParams();
  const {
    form,
    dadosServidor,
    formPronto,
    carregando,
    erroCarregamento,
    recarregar,
    abrirPainelHistorico,
    fecharPainelHistorico,
    historico,
    painelHistoricoAberto,
  } = useDetalheServidor();
  const navigate = useNavigate();
  const reativacao = useReativarPerfil(rf);

  return (
    <>
      <CabecalhoPagina
        titulo="Vacância"
        descricao="Consulte ou atualize os dados funcionais de uma pessoa servidora vacanciada."
        acoes={
          <>
            <Button
              type="default"
              onClick={() => navigate(CAMINHOS.cadastroAtualizacaoVacancia)}
            >
              Voltar
            </Button>
            <Button
              type="default"
              icon={<AccessTimeOutlinedIcon fontSize="small" />}
              onClick={abrirPainelHistorico}
            >
              Histórico de atualizações
            </Button>
            <Button
              type="default"
              icon={<ReplayOutlinedIcon fontSize="small" />}
              onClick={reativacao.abrirModal}
            >
              Reativar perfil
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
              <CardServidor
                servidor={{ ...dadosServidor.servidor, situacao: "Vacanciado" }}
                rotuloCargo="Último cargo"
                varianteSituacao="neutro"
                lateral={[
                  {
                    rotulo: "Data da vacância",
                    valor: formatarDataVacancia(
                      dadosServidor.dataEncerramentoVinculo,
                    ),
                  },
                  {
                    rotulo: "Data da publicação no D.O",
                    valor: DATA_VAZIA,
                  },
                ].map((data) => (
                  <CampoIdentificacao key={data.rotulo} $semQuebra>
                    <RotuloCampo>{data.rotulo}</RotuloCampo>
                    <ValorCampo>{data.valor}</ValorCampo>
                  </CampoIdentificacao>
                ))}
              />
              {formPronto ? (
                <FormProvider {...form}>
                  <ListaInformacoesCadastro
                    exibirEncerramento={false}
                    desabilitado
                  />
                </FormProvider>
              ) : null}
            </>
          ) : null}
        </Spin>
      </ConteudoPagina>

      <PainelHistoricoAtualizacoes
        aberto={painelHistoricoAberto}
        registros={historico}
        aoFechar={fecharPainelHistorico}
      />

      <ModalBase
        aberto={reativacao.modalAberto}
        titulo="Reativar perfil"
        mensagem="Este perfil está inativo por motivo de vacância. Ao reativar, o servidor será contabilizado entre os lotados da unidade educacional. Deseja reativar o perfil?"
        textoConfirmar="Reativar perfil"
        confirmarPrimario
        confirmando={reativacao.reativando}
        aoConfirmar={reativacao.confirmarReativacao}
        aoCancelar={reativacao.fecharModal}
      />
    </>
  );
}

export default AtualizacaoServidorVacanciado;
