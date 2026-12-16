import ApartmentOutlinedIcon from "@mui/icons-material/ApartmentOutlined";
import BarChartOutlinedIcon from "@mui/icons-material/BarChartOutlined";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import ExpandMoreRoundedIcon from "@mui/icons-material/ExpandMoreRounded";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import ShieldOutlinedIcon from "@mui/icons-material/ShieldOutlined";
import type { CollapseProps } from "antd";
import type { ComponentType } from "react";
import { CabecalhoSecao } from "@/componentes/CabecalhoSecao";
import { CardDescricao, CardTitulo } from "@/estilos";
import type { EstadoDetalheServidor } from "../hooks/useDetalheServidor";
import {
  BlocoInformacoes,
  IconeDestaque,
  InformacoesCadastroSecoes,
  RotuloSecao,
  TextosSecao,
} from "../Estilos";
import { CardAtividade } from "./CardAtividade";
import { CardDadosConcurso } from "./CardDadosConcurso";
import { CardDadosFuncionais } from "./CardDadosFuncionais";
import { CardEncerramento } from "./CardEncerramento";
import { CardInformacoesAdicionais } from "./CardInformacoesAdicionais";
import { CardLotacaoExercicio } from "./CardLotacaoExercicio";
import { CardReadaptacao } from "./CardReadaptacao";

export interface ListaInformacoesCadastroProps {
  estado: EstadoDetalheServidor;
  exibirEncerramento?: boolean;
  desabilitado?: boolean;
}

function Rotulo({
  titulo,
  descricao,
  icone: Icone,
  alerta = false,
}: {
  titulo: string;
  descricao: string;
  icone: ComponentType;
  alerta?: boolean;
}) {
  return (
    <RotuloSecao>
      <IconeDestaque $alerta={alerta} aria-hidden>
        <Icone />
      </IconeDestaque>
      <TextosSecao>
        <CardTitulo>{titulo}</CardTitulo>
        <CardDescricao>{descricao}</CardDescricao>
      </TextosSecao>
    </RotuloSecao>
  );
}

export function ListaInformacoesCadastro({
  estado,
  exibirEncerramento = true,
  desabilitado = false,
}: ListaInformacoesCadastroProps) {
  const unidade =
    estado.abaUnidade === "lotacao" ? estado.lotacao : estado.exercicio;

  const itens: CollapseProps["items"] = [
    {
      key: "dados-funcionais",
      label: (
        <Rotulo
          titulo="Dados funcionais"
          descricao="Identificação e situação do cargo base"
          icone={PersonOutlineIcon}
        />
      ),
      children: (
        <CardDadosFuncionais
          registroFuncional={estado.registroFuncional}
          cl={estado.cl}
          vinculo={estado.vinculo}
          cpf={estado.cpf}
          cargoAtual={estado.cargoAtual}
          codigoCargo={estado.codigoCargo}
          situacaoCargoBase={estado.situacaoCargoBase}
          erroSituacao={estado.errosValidacao.situacao_funcional}
          desabilitado={desabilitado}
          aoAlterarSituacao={(valor) =>
            estado.alterarCampo("situacaoCargoBase", valor)
          }
        />
      ),
    },
    {
      key: "atividade",
      label: (
        <Rotulo
          titulo="Atividade"
          descricao="Atividade atual, afastamento e vaga"
          icone={BarChartOutlinedIcon}
        />
      ),
      children: (
        <CardAtividade
          atividade={estado.atividade}
          tipoVaga={estado.tipoVaga}
          dataRetorno={estado.dataRetorno}
          realocado={estado.realocado}
          erroAtividade={estado.errosValidacao.atividade}
          erroTipoVaga={estado.errosValidacao.tipo_vaga_ocupada}
          erroDataRetorno={estado.errosValidacao.data_retorno_afastamento}
          desabilitado={desabilitado}
          aoAlterarAtividade={(valor) => estado.alterarCampo("atividade", valor)}
          aoAlterarTipoVaga={(valor) => estado.alterarCampo("tipoVaga", valor)}
          aoAlterarDataRetorno={(valor) =>
            estado.alterarCampo("dataRetorno", valor)
          }
          aoAlterarRealocado={(valor) =>
            estado.alterarCampo("realocado", valor)
          }
        />
      ),
    },
    {
      key: "lotacao-exercicio",
      label: (
        <Rotulo
          titulo="Lotação e exercício"
          descricao="Unidades de lotação e de exercício"
          icone={ApartmentOutlinedIcon}
        />
      ),
      children: (
        <CardLotacaoExercicio
          aba={estado.abaUnidade}
          unidade={unidade}
          tipoLotacao={estado.tipoLotacao}
          erroTipoLotacao={estado.errosValidacao.tipo_lotacao}
          aoSelecionarAba={estado.selecionarAbaUnidade}
          aoAlterarTipoLotacao={(valor) =>
            estado.alterarCampo("tipoLotacao", valor)
          }
          desabilitado={desabilitado}
        />
      ),
    },
    {
      key: "dados-concurso",
      label: (
        <Rotulo
          titulo="Dados do concurso"
          descricao="Classificação e etapas de ingresso"
          icone={DescriptionOutlinedIcon}
        />
      ),
      children: (
        <CardDadosConcurso
          classificacaoGeral={estado.classificacaoGeral}
          classificacaoNna={estado.classificacaoNna}
          classificacaoPcd={estado.classificacaoPcd}
          dataConvocacao={estado.dataConvocacao}
          dataEscolha={estado.dataEscolhaConcurso}
          dataNomeacao={estado.dataNomeacao}
          erroDataConvocacao={estado.errosValidacao.data_convocacao}
          erroDataEscolha={estado.errosValidacao.data_escolha}
          erroDataNomeacao={estado.errosValidacao.data_nomeacao}
          desabilitado={desabilitado}
          aoAlterarDataConvocacao={(valor) =>
            estado.alterarCampo("dataConvocacao", valor)
          }
          aoAlterarDataEscolha={(valor) =>
            estado.alterarCampo("dataEscolhaConcurso", valor)
          }
          aoAlterarDataNomeacao={(valor) =>
            estado.alterarCampo("dataNomeacao", valor)
          }
        />
      ),
    },
    {
      key: "informacoes-adicionais",
      label: (
        <Rotulo
          titulo="Informações adicionais"
          descricao="Condições complementares do cadastro"
          icone={InfoOutlinedIcon}
        />
      ),
      children: (
        <CardInformacoesAdicionais
          liminar={estado.liminar}
          remocao={estado.remocao}
          desabilitado={desabilitado}
          aoAlterarLiminar={(valor) => estado.alterarCampo("liminar", valor)}
          aoAlterarRemocao={(valor) => estado.alterarCampo("remocao", valor)}
        />
      ),
    },
    {
      key: "readaptacao-funcional",
      label: (
        <Rotulo
          titulo="Readaptação funcional"
          descricao="Consulte os motivos e as datas das atualizações realizadas no cadastro."
          icone={EditOutlinedIcon}
        />
      ),
      children: (
        <CardReadaptacao
          tipoLaudo={estado.tipoLaudo}
          atividade={estado.atividadeReadaptacao}
          erroTipoLaudo={estado.errosValidacao.readaptacao_tipo_laudo}
          erroAtividade={estado.errosValidacao.readaptacao_atividade}
          desabilitado={desabilitado}
          aoAlterarTipoLaudo={(valor) =>
            estado.alterarCampo("tipoLaudo", valor)
          }
          aoAlterarAtividade={(valor) =>
            estado.alterarCampo("atividadeReadaptacao", valor)
          }
        />
      ),
    },
    {
      key: "encerramento-vinculo",
      label: (
        <Rotulo
          titulo="Encerramento do vínculo"
          descricao="Alterações nesta data afetam o status do cadastro."
          icone={ShieldOutlinedIcon}
          alerta
        />
      ),
      children: (
        <CardEncerramento
          dataEscolha={estado.dataEscolhaEncerramento}
          aoAlterarDataEscolha={(valor) =>
            estado.alterarCampo("dataEscolhaEncerramento", valor)
          }
        />
      ),
    },
  ];

  return (
    <BlocoInformacoes>
      <CabecalhoSecao
        titulo="Informações do cadastro"
        descricao="Os campos de identificação do servidor não podem ser editados."
      />

      <InformacoesCadastroSecoes
        bordered={false}
        expandIconPosition="end"
        expandIcon={() => (
          <ExpandMoreRoundedIcon aria-hidden fontSize="small" />
        )}
        items={
          exibirEncerramento
            ? itens
            : itens.filter((item) => item.key !== "encerramento-vinculo")
        }
      />
    </BlocoInformacoes>
  );
}

export default ListaInformacoesCadastro;
