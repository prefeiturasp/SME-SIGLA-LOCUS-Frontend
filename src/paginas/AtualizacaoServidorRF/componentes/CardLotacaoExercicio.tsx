import { Col, ConfigProvider, Form, Row } from "antd";
import { Controller, useFormContext } from "react-hook-form";
import { InputForm, SelectForm } from "@/estilos";
import type { AbaUnidade } from "../dados/dadosEstaticos";
import type { FormServidorAtivo } from "../dados/mapearServidorAtivo";
import { AlternadorUnidade } from "../Estilos";
import { useGetOpcoesServidor } from "../hooks/useGetOpcoesServidor";

const OPCOES_ABA = [
  { label: "Unidade de lotação", value: "lotacao" },
  { label: "Unidade de exercício", value: "exercicio" },
];

export function CardLotacaoExercicio() {
  const { control, setValue, watch } =
    useFormContext<FormServidorAtivo>();
  const { data: opcoes } = useGetOpcoesServidor();
  const aba = watch("abaUnidade");
  const unidade = watch(aba);

  return (
    <>
      <ConfigProvider componentDisabled={false}>
        <AlternadorUnidade
          block
          value={aba}
          options={OPCOES_ABA}
          onChange={(valor) =>
            setValue("abaUnidade", valor as AbaUnidade, {
              shouldDirty: false,
            })
          }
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
          <Controller
            name="tipoLotacao"
            control={control}
            render={({ field, fieldState }) => (
              <Form.Item
                label="Tipo de lotação"
                validateStatus={fieldState.error ? "error" : undefined}
                help={fieldState.error?.message}
                style={{ marginBottom: 0 }}
              >
                <SelectForm
                  aria-label="Tipo de lotação"
                  placeholder="Selecione"
                  value={field.value || undefined}
                  options={opcoes?.tipo_lotacao}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                />
              </Form.Item>
            )}
          />
        </Col>
      </Row>
    </>
  );
}

export default CardLotacaoExercicio;
