import { CabecalhoPagina } from "@/componentes/CabecalhoPagina";
import { ModalBase } from "@/componentes/ModalBase";
import { PaginaErro } from "@/componentes/PaginaErro";
import { ConteudoPagina } from "@/estilos";
import { usePerfilReativado } from "@/paginas/BuscaServidorVacanciado/hooks/usePerfilReativado";
import { CardBuscarServidor } from "./componentes/CardBuscarServidor";
import { useAtualizacaoRegistroFuncional } from "./hooks/useAtualizacaoRegistroFuncional";

export function BuscaServidorRF() {
  const {
    termo,
    sugestoes,
    erroBusca,
    semResultado,
    buscando,
    alterarTermo,
    selecionarServidor,
    buscarServidor,
  } = useAtualizacaoRegistroFuncional();
  const perfilReativado = usePerfilReativado();

  return (
    <>
      <CabecalhoPagina
        titulo="Atualização por registro funcional (RF)"
        descricao="Consulte ou atualize os dados funcionais de uma pessoa servidora."
      />

      <ConteudoPagina>
        <CardBuscarServidor
          termo={termo}
          sugestoes={sugestoes}
          erroBusca={erroBusca}
          buscando={buscando}
          aoAlterarTermo={alterarTermo}
          aoSelecionarServidor={selecionarServidor}
          aoBuscar={buscarServidor}
        />

        {semResultado ? (
          <PaginaErro
            titulo="Não encontramos nenhuma pessoa"
            descricao="Verifique se os dados inseridos estão corretos e tente novamente."
            margemTopo={0}
          />
        ) : null}
      </ConteudoPagina>

      <ModalBase
        aberto={perfilReativado.aberto}
        titulo="Perfil reativado!"
        mensagem={
          <>
            Você pode conferir ou atualizar as informações do servidor clicando
            em <strong>“pesquisar por RF”</strong>.
          </>
        }
        textoAcaoSecundaria="Pesquisar por RF"
        aoAcaoSecundaria={perfilReativado.pesquisarPorRF}
        textoConfirmar="Fechar"
        confirmarPrimario
        aoConfirmar={perfilReativado.fechar}
        aoCancelar={perfilReativado.fechar}
      />
    </>
  );
}

export default BuscaServidorRF;
