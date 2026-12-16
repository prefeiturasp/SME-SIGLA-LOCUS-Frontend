import { Col, ConfigProvider, Form, Row } from "antd";
import { InputForm, SelectForm } from "@/estilos";
import { opcoesTipoLotacao, type AbaUnidade } from "../dados/dadosEstaticos";
import { AlternadorUnidade } from "../Estilos";

const OPCOES_ABA = [
  { label: "Unidade de lotação", value: "lotacao" },
  { label: "Unidade de exercício", value: "exercicio" },
];

export interface UnidadeCadastro {
  codigoEol: string;
  tipo: string;
  dre: string;
  nomeUnidade: string;
}

export interface CardLotacaoExercicioProps {
  aba: AbaUnidade;
  unidade: UnidadeCadastro;
  tipoLotacao?: string;
  erroTipoLotacao?: string;
  aoSelecionarAba: (aba: AbaUnidade) => void;
  aoAlterarTipoLotacao?: (valor: string) => void;
  desabilitado?: boolean;
}

export function CardLotacaoExercicio({
  aba,
  unidade,
  tipoLotacao,
  erroTipoLotacao,
  aoSelecionarAba,
  aoAlterarTipoLotacao,
  desabilitado = false,
}: CardLotacaoExercicioProps) {
  return (
    <Form layout="vertical" disabled={desabilitado}>
      <ConfigProvider componentDisabled={false}>
        <AlternadorUnidade
          block
          value={aba}
          options={OPCOES_ABA}
          onChange={(valor) => aoSelecionarAba(valor as AbaUnidade)}
        />
      </ConfigProvider>

      <Form.Item
        label="Código EOL"
        htmlFor="codigo-eol"
        style={{ marginBottom: 16 }}
      >
        <InputForm id="codigo-eol" readOnly value={unidade.codigoEol} />
      </Form.Item>

      <Row gutter={16}>
        <Col xs={24} md={12} xl={6}>
          <Form.Item
            label="Tipo"
            htmlFor="tipo-unidade"
            style={{ marginBottom: 0 }}
          >
            <InputForm id="tipo-unidade" disabled value={unidade.tipo} />
          </Form.Item>
        </Col>
        <Col xs={24} md={12} xl={6}>
          <Form.Item
            label="Diretoria Regional de Educação"
            htmlFor="dre-unidade"
            style={{ marginBottom: 0 }}
          >
            <InputForm id="dre-unidade" disabled value={unidade.dre} />
          </Form.Item>
        </Col>
        <Col xs={24} md={12} xl={6}>
          <Form.Item
            label="Nome da Unidade Educacional"
            htmlFor="nome-unidade"
            style={{ marginBottom: 0 }}
          >
            <InputForm id="nome-unidade" disabled value={unidade.nomeUnidade} />
          </Form.Item>
        </Col>
        <Col xs={24} md={12} xl={6}>
          <Form.Item
            label="Tipo de lotação"
            validateStatus={erroTipoLotacao ? "error" : undefined}
            help={erroTipoLotacao}
            style={{ marginBottom: 0 }}
          >
            <SelectForm
              aria-label="Tipo de lotação"
              placeholder="Selecione"
              value={tipoLotacao || undefined}
              options={opcoesTipoLotacao}
              onChange={(valor) => aoAlterarTipoLotacao?.(String(valor))}
            />
          </Form.Item>
        </Col>
      </Row>
    </Form>
  );
}

export default CardLotacaoExercicio;
