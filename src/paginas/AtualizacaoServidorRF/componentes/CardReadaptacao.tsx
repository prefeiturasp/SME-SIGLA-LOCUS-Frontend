import { Col, Form, Row } from "antd";
import { SelectForm } from "@/estilos";
import {
  opcoesAtividadeReadaptacao,
  opcoesTipoLaudo,
} from "../dados/dadosEstaticos";

export interface CardReadaptacaoProps {
  tipoLaudo?: string;
  atividade?: string;
  erroTipoLaudo?: string;
  erroAtividade?: string;
  desabilitado?: boolean;
  aoAlterarTipoLaudo?: (valor: string) => void;
  aoAlterarAtividade?: (valor: string) => void;
}

export function CardReadaptacao({
  tipoLaudo,
  atividade,
  erroTipoLaudo,
  erroAtividade,
  desabilitado = false,
  aoAlterarTipoLaudo,
  aoAlterarAtividade,
}: CardReadaptacaoProps) {
  return (
    <Form layout="vertical" disabled={desabilitado}>
      <Row gutter={16}>
        <Col xs={24} md={12}>
          <Form.Item
            label="Tipo de laudo"
            validateStatus={erroTipoLaudo ? "error" : undefined}
            help={erroTipoLaudo}
            style={{ marginBottom: 0 }}
          >
            <SelectForm
              aria-label="Tipo de laudo"
              placeholder="Selecione"
              value={tipoLaudo || undefined}
              options={opcoesTipoLaudo}
              onChange={(valor) => aoAlterarTipoLaudo?.(String(valor))}
            />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item
            label="Atividade"
            validateStatus={erroAtividade ? "error" : undefined}
            help={erroAtividade}
            style={{ marginBottom: 0 }}
          >
            <SelectForm
              aria-label="Atividade"
              placeholder="Selecione"
              value={atividade || undefined}
              options={opcoesAtividadeReadaptacao}
              onChange={(valor) => aoAlterarAtividade?.(String(valor))}
            />
          </Form.Item>
        </Col>
      </Row>
    </Form>
  );
}

export default CardReadaptacao;
