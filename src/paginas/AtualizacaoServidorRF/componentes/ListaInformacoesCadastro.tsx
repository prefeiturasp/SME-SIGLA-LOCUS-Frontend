import ApartmentOutlinedIcon from "@mui/icons-material/ApartmentOutlined";
import BarChartOutlinedIcon from "@mui/icons-material/BarChartOutlined";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import ExpandMoreRoundedIcon from "@mui/icons-material/ExpandMoreRounded";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import ShieldOutlinedIcon from "@mui/icons-material/ShieldOutlined";
import { Form, type CollapseProps } from "antd";
import type { ComponentType } from "react";
import { CabecalhoSecao } from "@/componentes/CabecalhoSecao";
import { CardDescricao, CardTitulo } from "@/estilos";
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

export const ID_FORM_CADASTRO = "form-cadastro-servidor";

export interface ListaInformacoesCadastroProps {
  exibirEncerramento?: boolean;
  desabilitado?: boolean;
  aoSalvar?: () => void;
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

const SECOES: NonNullable<CollapseProps["items"]> = [
  {
    key: "dados-funcionais",
    label: (
      <Rotulo
        titulo="Dados funcionais"
        descricao="Identificação e situação do cargo base"
        icone={PersonOutlineIcon}
      />
    ),
    children: <CardDadosFuncionais />,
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
    children: <CardAtividade />,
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
    children: <CardLotacaoExercicio />,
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
    children: <CardDadosConcurso />,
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
    children: <CardInformacoesAdicionais />,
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
    children: <CardReadaptacao />,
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
    children: <CardEncerramento />,
  },
];

export function ListaInformacoesCadastro({
  exibirEncerramento = true,
  desabilitado = false,
  aoSalvar,
}: ListaInformacoesCadastroProps) {
  return (
    <BlocoInformacoes>
      <CabecalhoSecao
        titulo="Informações do cadastro"
        descricao="Os campos de identificação do servidor não podem ser editados."
      />

      <Form
        id={ID_FORM_CADASTRO}
        layout="vertical"
        disabled={desabilitado}
        onFinish={() => aoSalvar?.()}
      >
        <InformacoesCadastroSecoes
          bordered={false}
          expandIconPosition="end"
          expandIcon={() => (
            <ExpandMoreRoundedIcon aria-hidden fontSize="small" />
          )}
          items={
            exibirEncerramento
              ? SECOES
              : SECOES.filter((item) => item.key !== "encerramento-vinculo")
          }
        />
      </Form>
    </BlocoInformacoes>
  );
}

export default ListaInformacoesCadastro;
