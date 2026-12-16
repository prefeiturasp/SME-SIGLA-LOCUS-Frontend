import { Col, DatePicker, Form, Row, Switch, Typography } from "antd";
import type { Dayjs } from "dayjs";
import { SelectForm } from "@/estilos";
import { opcoesAtividade, opcoesTipoVaga } from "../dados/dadosEstaticos";
import { RealocadoSecao } from "../Estilos";

const { Text } = Typography;

export interface CardAtividadeProps {
  atividade: string;
  tipoVaga: string;
  dataRetorno: Dayjs | null;
  realocado: boolean;
  erroAtividade?: string;
  erroTipoVaga?: string;
  erroDataRetorno?: string;
  desabilitado?: boolean;
  aoAlterarAtividade?: (valor: string) => void;
  aoAlterarTipoVaga?: (valor: string) => void;
  aoAlterarDataRetorno?: (valor: Dayjs | null) => void;
  aoAlterarRealocado?: (valor: boolean) => void;
}

export function CardAtividade({
  atividade,
  tipoVaga,
  dataRetorno,
  realocado,
  erroAtividade,
  erroTipoVaga,
  erroDataRetorno,
  desabilitado = false,
  aoAlterarAtividade,
  aoAlterarTipoVaga,
  aoAlterarDataRetorno,
  aoAlterarRealocado,
}: CardAtividadeProps) {
  return (
    <Form layout="vertical" disabled={desabilitado}>
      <Row gutter={16}>
        <Col xs={24} md={12}>
          <Form.Item
            label="Atividade"
            validateStatus={erroAtividade ? "error" : undefined}
            help={erroAtividade}
            style={{ marginBottom: 16 }}
          >
            <SelectForm
              aria-label="Atividade"
              placeholder="Selecione"
              value={atividade || undefined}
              options={opcoesAtividade}
              onChange={(valor) => aoAlterarAtividade?.(String(valor))}
            />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item
            label="Data de retorno do afastamento"
            htmlFor="data-retorno-afastamento"
            validateStatus={erroDataRetorno ? "error" : undefined}
            help={erroDataRetorno}
            style={{ marginBottom: 16 }}
          >
            <DatePicker
              id="data-retorno-afastamento"
              format="DD/MM/YYYY"
              placeholder="00/00/0000"
              allowClear
              inputReadOnly
              value={dataRetorno}
              onChange={(valor) => aoAlterarDataRetorno?.(valor)}
              style={{ width: "100%" }}
            />
          </Form.Item>
        </Col>

        <Col xs={24} md={12}>
          <Form.Item
            label="Tipo de vaga ocupada"
            validateStatus={erroTipoVaga ? "error" : undefined}
            help={erroTipoVaga}
            style={{ marginBottom: 0 }}
          >
            <SelectForm
              aria-label="Tipo de vaga ocupada"
              placeholder="Selecione"
              value={tipoVaga || undefined}
              options={opcoesTipoVaga}
              onChange={(valor) => aoAlterarTipoVaga?.(String(valor))}
            />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item label="Realocado" style={{ marginBottom: 0 }}>
            <RealocadoSecao>
              <Text style={{ fontSize: 13 }}>
                Selecione caso o servidor tenha sido realocado.
              </Text>
              <Switch
                checked={realocado}
                disabled={desabilitado}
                checkedChildren="Sim"
                unCheckedChildren="Não"
                aria-label="Realocado"
                onChange={(valor) => aoAlterarRealocado?.(valor)}
              />
            </RealocadoSecao>
          </Form.Item>
        </Col>
      </Row>
    </Form>
  );
}

export default CardAtividade;
