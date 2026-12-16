import { Col, DatePicker, Form, Row } from "antd";
import type { Dayjs } from "dayjs";
import { InputForm } from "@/estilos";
import { TituloGrupo } from "../Estilos";

export interface CardDadosConcursoProps {
  classificacaoGeral: string;
  classificacaoNna: string;
  classificacaoPcd: string;
  dataConvocacao: Dayjs | null;
  dataEscolha: Dayjs | null;
  dataNomeacao: Dayjs | null;
  erroDataConvocacao?: string;
  erroDataEscolha?: string;
  erroDataNomeacao?: string;
  desabilitado?: boolean;
  aoAlterarDataConvocacao?: (valor: Dayjs | null) => void;
  aoAlterarDataEscolha?: (valor: Dayjs | null) => void;
  aoAlterarDataNomeacao?: (valor: Dayjs | null) => void;
}

export function CardDadosConcurso({
  classificacaoGeral,
  classificacaoNna,
  classificacaoPcd,
  dataConvocacao,
  dataEscolha,
  dataNomeacao,
  erroDataConvocacao,
  erroDataEscolha,
  erroDataNomeacao,
  desabilitado = false,
  aoAlterarDataConvocacao,
  aoAlterarDataEscolha,
  aoAlterarDataNomeacao,
}: CardDadosConcursoProps) {
  return (
    <Form layout="vertical" disabled={desabilitado}>
      <TituloGrupo>Classificação</TituloGrupo>
      <Row gutter={16}>
        <Col xs={24} md={8}>
          <Form.Item
            label="Classificação geral"
            htmlFor="classificacao-geral"
            style={{ marginBottom: 16 }}
          >
            <InputForm
              id="classificacao-geral"
              readOnly
              value={classificacaoGeral}
            />
          </Form.Item>
        </Col>
        <Col xs={24} md={8}>
          <Form.Item
            label="Classificação NNA"
            htmlFor="classificacao-nna"
            style={{ marginBottom: 16 }}
          >
            <InputForm
              id="classificacao-nna"
              readOnly
              placeholder="Exemplo: 100"
              value={classificacaoNna}
            />
          </Form.Item>
        </Col>
        <Col xs={24} md={8}>
          <Form.Item
            label="Classificação PCD"
            htmlFor="classificacao-pcd"
            style={{ marginBottom: 0 }}
          >
            <InputForm
              id="classificacao-pcd"
              readOnly
              placeholder="Exemplo: 100"
              value={classificacaoPcd}
            />
          </Form.Item>
        </Col>
      </Row>

      <TituloGrupo>Etapas de ingresso</TituloGrupo>
      <Row gutter={16}>
        <Col xs={24} md={8}>
          <Form.Item
            label="Data da convocação"
            htmlFor="data-convocacao"
            validateStatus={erroDataConvocacao ? "error" : undefined}
            help={erroDataConvocacao}
            style={{ marginBottom: 16 }}
          >
            <DatePicker
              id="data-convocacao"
              format="DD/MM/YYYY"
              placeholder="00/00/0000"
              allowClear
              inputReadOnly
              value={dataConvocacao}
              onChange={(valor) => aoAlterarDataConvocacao?.(valor)}
              style={{ width: "100%" }}
            />
          </Form.Item>
        </Col>
        <Col xs={24} md={8}>
          <Form.Item
            label="Data da escolha"
            htmlFor="data-escolha-concurso"
            validateStatus={erroDataEscolha ? "error" : undefined}
            help={erroDataEscolha}
            style={{ marginBottom: 16 }}
          >
            <DatePicker
              id="data-escolha-concurso"
              format="DD/MM/YYYY"
              placeholder="00/00/0000"
              allowClear
              inputReadOnly
              value={dataEscolha}
              onChange={(valor) => aoAlterarDataEscolha?.(valor)}
              style={{ width: "100%" }}
            />
          </Form.Item>
        </Col>
        <Col xs={24} md={8}>
          <Form.Item
            label="Data da nomeação"
            htmlFor="data-nomeacao"
            validateStatus={erroDataNomeacao ? "error" : undefined}
            help={erroDataNomeacao}
            style={{ marginBottom: 0 }}
          >
            <DatePicker
              id="data-nomeacao"
              format="DD/MM/YYYY"
              placeholder="00/00/0000"
              allowClear
              inputReadOnly
              value={dataNomeacao}
              onChange={(valor) => aoAlterarDataNomeacao?.(valor)}
              style={{ width: "100%" }}
            />
          </Form.Item>
        </Col>
      </Row>
    </Form>
  );
}

export default CardDadosConcurso;
