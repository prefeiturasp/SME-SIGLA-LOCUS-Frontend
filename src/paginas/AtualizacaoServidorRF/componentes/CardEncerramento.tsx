import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import { DatePicker, Form } from "antd";
import { Controller, useFormContext } from "react-hook-form";
import {
  textoAjudaEncerramento,
  textoAvisoVacancia,
} from "../dados/dadosEstaticos";
import type { FormServidorAtivo } from "../dados/mapearServidorAtivo";
import { AvisoVacancia } from "../Estilos";

export function CardEncerramento() {
  const { control } = useFormContext<FormServidorAtivo>();

  return (
    <>
      <Controller
        name="dataEscolhaEncerramento"
        control={control}
        render={({ field, fieldState }) => (
          <Form.Item
            label="Data da escolha"
            htmlFor="data-escolha-encerramento"
            help={fieldState.error?.message ?? textoAjudaEncerramento}
            validateStatus={fieldState.error ? "error" : undefined}
            style={{ marginBottom: 0 }}
          >
            <DatePicker
              id="data-escolha-encerramento"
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
      <AvisoVacancia
        type="error"
        showIcon
        icon={<InfoOutlinedIcon fontSize="small" />}
        message={textoAvisoVacancia}
      />
    </>
  );
}

export default CardEncerramento;
