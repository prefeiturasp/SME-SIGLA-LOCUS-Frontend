import { Col, DatePicker, Form, Row } from "antd";
import { Controller, useFormContext } from "react-hook-form";
import { InputForm } from "@/estilos";
import type { FormServidorAtivo } from "../dados/mapearServidorAtivo";
import { TituloGrupo } from "../Estilos";

const CLASSIFICACOES = [
  {
    nome: "classificacaoGeral",
    rotulo: "Classificação geral",
    id: "classificacao-geral",
  },
  {
    nome: "classificacaoNna",
    rotulo: "Classificação NNA",
    id: "classificacao-nna",
    placeholder: "Exemplo: 100",
  },
  {
    nome: "classificacaoPcd",
    rotulo: "Classificação PCD",
    id: "classificacao-pcd",
    placeholder: "Exemplo: 100",
  },
] as const;

const DATAS_INGRESSO = [
  {
    nome: "dataConvocacao",
    rotulo: "Data da convocação",
    id: "data-convocacao",
  },
  {
    nome: "dataEscolhaConcurso",
    rotulo: "Data da escolha",
    id: "data-escolha-concurso",
  },
  { nome: "dataNomeacao", rotulo: "Data da nomeação", id: "data-nomeacao" },
] as const;

export function CardDadosConcurso() {
  const { control, watch } = useFormContext<FormServidorAtivo>();

  return (
    <>
      <TituloGrupo>Classificação</TituloGrupo>
      <Row gutter={16}>
        {CLASSIFICACOES.map((campo) => (
          <Col xs={24} md={8} key={campo.nome}>
            <Form.Item
              label={campo.rotulo}
              htmlFor={campo.id}
              style={{ marginBottom: 16 }}
            >
              <InputForm
                id={campo.id}
                readOnly
                placeholder={
                  "placeholder" in campo ? campo.placeholder : undefined
                }
                value={watch(campo.nome)}
              />
            </Form.Item>
          </Col>
        ))}
      </Row>

      <TituloGrupo>Etapas de ingresso</TituloGrupo>
      <Row gutter={16}>
        {DATAS_INGRESSO.map((campo) => (
          <Col xs={24} md={8} key={campo.nome}>
            <Controller
              name={campo.nome}
              control={control}
              render={({ field, fieldState }) => (
                <Form.Item
                  label={campo.rotulo}
                  htmlFor={campo.id}
                  validateStatus={fieldState.error ? "error" : undefined}
                  help={fieldState.error?.message}
                  style={{ marginBottom: 16 }}
                >
                  <DatePicker
                    id={campo.id}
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
        ))}
      </Row>
    </>
  );
}

export default CardDadosConcurso;
