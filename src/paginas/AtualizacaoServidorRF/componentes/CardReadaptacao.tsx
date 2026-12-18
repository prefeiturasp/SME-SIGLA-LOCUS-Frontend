import { Col, Form, Row } from "antd";
import { Controller, useFormContext } from "react-hook-form";
import { SelectForm } from "@/estilos";
import {
  opcoesAtividadeReadaptacao,
  opcoesTipoLaudo,
} from "../dados/dadosEstaticos";
import type { FormServidorAtivo } from "../dados/mapearServidorAtivo";

const CAMPOS_READAPTACAO = [
  {
    nome: "tipoLaudo",
    rotulo: "Tipo de laudo",
    opcoes: opcoesTipoLaudo,
  },
  {
    nome: "atividadeReadaptacao",
    rotulo: "Atividade",
    opcoes: opcoesAtividadeReadaptacao,
  },
] as const;

export function CardReadaptacao() {
  const { control } = useFormContext<FormServidorAtivo>();

  return (
    <Row gutter={16}>
      {CAMPOS_READAPTACAO.map((campo) => (
        <Col xs={24} md={12} key={campo.nome}>
          <Controller
            name={campo.nome}
            control={control}
            render={({ field, fieldState }) => (
              <Form.Item
                label={campo.rotulo}
                validateStatus={fieldState.error ? "error" : undefined}
                help={fieldState.error?.message}
                style={{ marginBottom: 0 }}
              >
                <SelectForm
                  aria-label={campo.rotulo}
                  placeholder="Selecione"
                  value={field.value || undefined}
                  options={[...campo.opcoes]}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                />
              </Form.Item>
            )}
          />
        </Col>
      ))}
    </Row>
  );
}

export default CardReadaptacao;
