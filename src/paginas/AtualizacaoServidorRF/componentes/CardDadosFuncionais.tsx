import { Col, Form, Row } from "antd";
import { Controller, useFormContext } from "react-hook-form";
import { InputForm, SelectForm } from "@/estilos";
import { opcoesSituacaoCargoBase } from "../dados/dadosEstaticos";
import type { FormServidorAtivo } from "../dados/mapearServidorAtivo";

const CAMPOS_SOMENTE_LEITURA = [
  {
    nome: "registroFuncional",
    rotulo: "Registro funcional (RF)",
    id: "rf-funcional",
  },
  { nome: "cl", rotulo: "CL", id: "cl-funcional" },
  { nome: "vinculo", rotulo: "Vínculo", id: "vinculo-funcional" },
  { nome: "cpf", rotulo: "CPF", id: "cpf-funcional" },
  { nome: "cargoAtual", rotulo: "Cargo atual", id: "cargo-funcional" },
  {
    nome: "codigoCargo",
    rotulo: "Código do cargo",
    id: "codigo-cargo-funcional",
  },
] as const;

export function CardDadosFuncionais() {
  const { control, watch } = useFormContext<FormServidorAtivo>();

  return (
    <Row gutter={16}>
      {CAMPOS_SOMENTE_LEITURA.map((campo, indice) => (
        <Col xs={24} md={8} key={campo.nome}>
          <Form.Item
            label={campo.rotulo}
            htmlFor={campo.id}
            style={{ marginBottom: indice < 6 ? 16 : 0 }}
          >
            <InputForm id={campo.id} disabled value={watch(campo.nome)} />
          </Form.Item>
        </Col>
      ))}

      <Col span={24}>
        <Controller
          name="situacaoCargoBase"
          control={control}
          render={({ field, fieldState }) => (
            <Form.Item
              label="Situação funcional do cargo base"
              validateStatus={fieldState.error ? "error" : undefined}
              help={fieldState.error?.message}
              style={{ marginBottom: 0 }}
            >
              <SelectForm
                aria-label="Situação funcional do cargo base"
                placeholder="Selecione"
                value={field.value || undefined}
                options={opcoesSituacaoCargoBase}
                onChange={field.onChange}
                onBlur={field.onBlur}
              />
            </Form.Item>
          )}
        />
      </Col>
    </Row>
  );
}

export default CardDadosFuncionais;
