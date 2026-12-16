import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import { DatePicker, Form } from "antd";
import type { Dayjs } from "dayjs";
import {
  textoAjudaEncerramento,
  textoAvisoVacancia,
} from "../dados/dadosEstaticos";
import { AvisoVacancia } from "../Estilos";

export interface CardEncerramentoProps {
  dataEscolha: Dayjs | null;
  erroDataEscolha?: string;
  aoAlterarDataEscolha?: (valor: Dayjs | null) => void;
}

export function CardEncerramento({
  dataEscolha,
  erroDataEscolha,
  aoAlterarDataEscolha,
}: CardEncerramentoProps) {
  return (
    <Form layout="vertical">
      <Form.Item
        label="Data da escolha"
        htmlFor="data-escolha-encerramento"
        help={erroDataEscolha ?? textoAjudaEncerramento}
        validateStatus={erroDataEscolha ? "error" : undefined}
        style={{ marginBottom: 0 }}
      >
        <DatePicker
          id="data-escolha-encerramento"
          format="DD/MM/YYYY"
          placeholder="00/00/0000"
          allowClear
          inputReadOnly
          value={dataEscolha}
          onChange={(valor) => aoAlterarDataEscolha?.(valor)}
          style={{ width: "100%" }}
        />
      </Form.Item>
      <AvisoVacancia
        type="error"
        showIcon
        icon={<InfoOutlinedIcon fontSize="small" />}
        message={textoAvisoVacancia}
      />
    </Form>
  );
}

export default CardEncerramento;
