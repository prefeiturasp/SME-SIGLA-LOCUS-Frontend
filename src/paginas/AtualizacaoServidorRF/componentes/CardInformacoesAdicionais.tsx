import { List, Switch, Typography } from "antd";
import { Controller, useFormContext } from "react-hook-form";
import type { FormServidorAtivo } from "../dados/mapearServidorAtivo";

const { Text } = Typography;

const CONDICOES = [
  {
    nome: "liminar",
    titulo: "Liminar",
    descricao: "Indique se há liminar relacionada ao cadastro.",
    rotulo: "Liminar",
  },
  {
    nome: "remocao",
    titulo: "Remoção",
    descricao: "Indique se houve remoção.",
    rotulo: "Remoção",
  },
] as const;

export function CardInformacoesAdicionais() {
  const { control } = useFormContext<FormServidorAtivo>();

  return (
    <List
      itemLayout="horizontal"
      dataSource={[...CONDICOES]}
      renderItem={(condicao) => (
        <List.Item
          actions={[
            <Controller
              key={condicao.nome}
              name={condicao.nome}
              control={control}
              render={({ field }) => (
                <Switch
                  checked={field.value}
                  checkedChildren="Sim"
                  unCheckedChildren="Não"
                  aria-label={condicao.rotulo}
                  onChange={field.onChange}
                />
              )}
            />,
          ]}
        >
          <List.Item.Meta
            title={<Text strong>{condicao.titulo}</Text>}
            description={
              <Text style={{ fontSize: 13 }}>{condicao.descricao}</Text>
            }
          />
        </List.Item>
      )}
    />
  );
}

export default CardInformacoesAdicionais;
