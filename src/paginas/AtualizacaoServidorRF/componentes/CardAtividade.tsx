import { Col, DatePicker, Form, Row, Switch, Typography } from "antd";
import { Controller, useFormContext } from "react-hook-form";
import { SelectForm } from "@/estilos";
import type { FormServidorAtivo } from "../dados/mapearServidorAtivo";
import { RealocadoSecao } from "../Estilos";
import { useGetOpcoesServidor } from "../hooks/useGetOpcoesServidor";

const { Text } = Typography;

export function CardAtividade() {
  const { control } = useFormContext<FormServidorAtivo>();
  const { data: opcoes } = useGetOpcoesServidor();

  return (
    <Row gutter={16}>
      <Col xs={24} md={12}>
        <Controller
          name="atividade"
          control={control}
          render={({ field, fieldState }) => (
            <Form.Item
              label="Atividade"
              validateStatus={fieldState.error ? "error" : undefined}
              help={fieldState.error?.message}
              style={{ marginBottom: 16 }}
            >
              <SelectForm
                aria-label="Atividade"
                placeholder="Selecione"
                value={field.value || undefined}
                options={opcoes?.atividade}
                onChange={field.onChange}
                onBlur={field.onBlur}
              />
            </Form.Item>
          )}
        />
      </Col>
      <Col xs={24} md={12}>
        <Controller
          name="dataRetorno"
          control={control}
          render={({ field, fieldState }) => (
            <Form.Item
              label="Data de retorno do afastamento"
              htmlFor="data-retorno-afastamento"
              validateStatus={fieldState.error ? "error" : undefined}
              help={fieldState.error?.message}
              style={{ marginBottom: 16 }}
            >
              <DatePicker
                id="data-retorno-afastamento"
                format="DD/MM/YYYY"
                placeholder="00/00/0000"
                allowClear
                inputReadOnly
                value={field.value}
                onChange={field.onChange}
                style={{ width: "100%" }}
              />
            </Form.Item>
          )}
        />
      </Col>

      <Col xs={24} md={12}>
        <Controller
          name="tipoVaga"
          control={control}
          render={({ field, fieldState }) => (
            <Form.Item
              label="Tipo de vaga ocupada"
              validateStatus={fieldState.error ? "error" : undefined}
              help={fieldState.error?.message}
              style={{ marginBottom: 0 }}
            >
              <SelectForm
                aria-label="Tipo de vaga ocupada"
                placeholder="Selecione"
                value={field.value || undefined}
                options={opcoes?.tipo_vaga_ocupada}
                onChange={field.onChange}
                onBlur={field.onBlur}
              />
            </Form.Item>
          )}
        />
      </Col>
      <Col xs={24} md={12}>
        <Controller
          name="realocado"
          control={control}
          render={({ field }) => (
            <Form.Item label="Realocado" style={{ marginBottom: 0 }}>
              <RealocadoSecao>
                <Text style={{ fontSize: 13 }}>
                  Selecione caso o servidor tenha sido realocado.
                </Text>
                <Switch
                  checked={field.value}
                  checkedChildren="Sim"
                  unCheckedChildren="Não"
                  aria-label="Realocado"
                  onChange={field.onChange}
                />
              </RealocadoSecao>
            </Form.Item>
          )}
        />
      </Col>
    </Row>
  );
}

export default CardAtividade;
