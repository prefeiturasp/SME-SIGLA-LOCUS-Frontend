import dayjs from "dayjs";
import { montarFormVacancia } from "@/paginas/AtualizacaoServidorVacanciado/dados/formEstatico";
import { formServidorAtivoSchema } from "../servidorAtivo";

describe("formServidorAtivoSchema", () => {
  const formValido = montarFormVacancia("123.456.7");

  it("aceita o cadastro com os campos obrigatórios preenchidos", () => {
    const resultado = formServidorAtivoSchema.safeParse({
      ...formValido,
      situacaoCargoBase: "ATIVO",
    });

    expect(resultado.success).toBe(true);
  });

  it("exige situação, atividade, tipo de vaga e tipo de lotação", () => {
    const resultado = formServidorAtivoSchema.safeParse({
      ...formValido,
      situacaoCargoBase: "",
      atividade: "",
      tipoVaga: "",
      tipoLotacao: "",
    });

    expect(resultado.success).toBe(false);
    if (resultado.success) return;

    const campos = resultado.error.issues.map((issue) => issue.path[0]);
    expect(campos).toEqual(
      expect.arrayContaining([
        "situacaoCargoBase",
        "atividade",
        "tipoVaga",
        "tipoLotacao",
      ]),
    );
  });

  it("aceita readaptação vazia", () => {
    expect(
      formServidorAtivoSchema.safeParse({
        ...formValido,
        situacaoCargoBase: "ATIVO",
        tipoLaudo: "",
        atividadeReadaptacao: "",
      }).success,
    ).toBe(true);
  });

  it("rejeita data inválida", () => {
    const resultado = formServidorAtivoSchema.safeParse({
      ...formValido,
      situacaoCargoBase: "ATIVO",
      dataNomeacao: dayjs("data-invalida"),
    });

    expect(resultado.success).toBe(false);
  });
});
