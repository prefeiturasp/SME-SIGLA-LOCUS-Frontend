import { Col, Form, Row } from "antd";
import { InputForm, SelectForm } from "@/estilos";
import { opcoesSituacaoCargoBase } from "../dados/dadosEstaticos";

export interface CardDadosFuncionaisProps {
  registroFuncional: string;
  cl: string;
  vinculo: string;
  cpf: string;
  cargoAtual: string;
  codigoCargo: string;
  situacaoCargoBase: string;
  erroSituacao?: string;
  desabilitado?: boolean;
  aoAlterarSituacao?: (valor: string) => void;
}

export function CardDadosFuncionais({
  registroFuncional,
  cl,
  vinculo,
  cpf,
  cargoAtual,
  codigoCargo,
  situacaoCargoBase,
  erroSituacao,
  desabilitado = false,
  aoAlterarSituacao,
}: CardDadosFuncionaisProps) {
  return (
    <Form layout="vertical" disabled={desabilitado}>
      <Row gutter={16}>
        <Col xs={24} md={8}>
          <Form.Item
            label="Registro funcional (RF)"
            htmlFor="rf-funcional"
            style={{ marginBottom: 16 }}
          >
            <InputForm id="rf-funcional" disabled value={registroFuncional} />
          </Form.Item>
        </Col>
        <Col xs={24} md={8}>
          <Form.Item
            label="CL"
            htmlFor="cl-funcional"
            style={{ marginBottom: 16 }}
          >
            <InputForm id="cl-funcional" disabled value={cl} />
          </Form.Item>
        </Col>
        <Col xs={24} md={8}>
          <Form.Item
            label="Vínculo"
            htmlFor="vinculo-funcional"
            style={{ marginBottom: 16 }}
          >
            <InputForm id="vinculo-funcional" disabled value={vinculo} />
          </Form.Item>
        </Col>

        <Col xs={24} md={8}>
          <Form.Item
            label="CPF"
            htmlFor="cpf-funcional"
            style={{ marginBottom: 16 }}
          >
            <InputForm id="cpf-funcional" disabled value={cpf} />
          </Form.Item>
        </Col>
        <Col xs={24} md={8}>
          <Form.Item
            label="Cargo atual"
            htmlFor="cargo-funcional"
            style={{ marginBottom: 16 }}
          >
            <InputForm id="cargo-funcional" disabled value={cargoAtual} />
          </Form.Item>
        </Col>
        <Col xs={24} md={8}>
          <Form.Item
            label="Código do cargo"
            htmlFor="codigo-cargo-funcional"
            style={{ marginBottom: 16 }}
          >
            <InputForm
              id="codigo-cargo-funcional"
              disabled
              value={codigoCargo}
            />
          </Form.Item>
        </Col>

        <Col span={24}>
          <Form.Item
            label="Situação funcional do cargo base"
            validateStatus={erroSituacao ? "error" : undefined}
            help={erroSituacao}
            style={{ marginBottom: 0 }}
          >
            <SelectForm
              aria-label="Situação funcional do cargo base"
              placeholder="Selecione"
              value={situacaoCargoBase || undefined}
              options={opcoesSituacaoCargoBase}
              onChange={(valor) => aoAlterarSituacao?.(String(valor))}
            />
          </Form.Item>
        </Col>
      </Row>
    </Form>
  );
}

export default CardDadosFuncionais;
