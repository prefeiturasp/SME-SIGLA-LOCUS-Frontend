import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ComProvedores } from "@/testes/renderizarComTema";
import { servidoresAtivosEstaticos } from "@/paginas/RelatoriosConsultasServidoresAtivos/dados/dadosEstaticos";
import { montarDetalhesServidor } from "@/paginas/RelatoriosConsultasServidoresAtivos/dados/montarDetalhesServidor";
import { PainelMaisDetalhes } from "../componentes/PainelMaisDetalhes";

const servidor = servidoresAtivosEstaticos[0];
const detalhes = montarDetalhesServidor(servidor);

function renderizarPainel(aoFechar = jest.fn()) {
  render(
    <ComProvedores>
      <PainelMaisDetalhes aberto secoes={detalhes} aoFechar={aoFechar} />
    </ComProvedores>,
  );
  return aoFechar;
}

describe("PainelMaisDetalhes (vacanciados)", () => {
  it("exibe titulo, secoes e campos do servidor", () => {
    renderizarPainel();

    const painel = screen.getByRole("dialog");
    expect(within(painel).getByText("Mais detalhes")).toBeInTheDocument();
    expect(
      within(painel).getByText(
        "Confira todos os dados do servidor selecionado.",
      ),
    ).toBeInTheDocument();

    for (const secao of detalhes) {
      const regiao = screen.getByRole("region", { name: secao.titulo });
      expect(within(regiao).getByText(secao.titulo)).toBeInTheDocument();
      expect(within(regiao).getByText(secao.descricao)).toBeInTheDocument();
    }

    const identificacao = screen.getByRole("region", {
      name: "Identificação do servidor",
    });
    expect(within(identificacao).getByText(servidor.nome)).toBeInTheDocument();
  });

  it("dispara aoFechar ao clicar no botao Fechar do rodape", async () => {
    const aoFechar = renderizarPainel();

    const rodape = document.querySelector(".ant-drawer-footer") as HTMLElement;
    await userEvent.click(
      within(rodape).getByRole("button", { name: "Fechar" }),
    );

    expect(aoFechar).toHaveBeenCalledTimes(1);
  });
});
