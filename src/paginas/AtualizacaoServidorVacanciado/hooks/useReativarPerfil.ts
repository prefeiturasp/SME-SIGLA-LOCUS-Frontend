import { useCallback, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useNotificacao } from "@/hooks/useNotificacao";
import { CAMINHOS, type EstadoNavegacaoVacancia } from "@/rotas/caminhos";
import { useReativarServidor } from "./useReativarServidor";

export interface EstadoReativarPerfil {
  modalAberto: boolean;
  reativando: boolean;
  abrirModal: () => void;
  fecharModal: () => void;
  confirmarReativacao: () => Promise<void>;
}

export function useReativarPerfil(rf: string): EstadoReativarPerfil {
  const navigate = useNavigate();
  const notificacao = useNotificacao();
  const reativarServidor = useReativarServidor(rf);
  const [modalAberto, setModalAberto] = useState(false);

  const abrirModal = useCallback(() => setModalAberto(true), []);

  const fecharModal = useCallback(() => {
    if (!reativarServidor.isPending) setModalAberto(false);
  }, [reativarServidor.isPending]);

  const confirmarReativacao = useCallback(async () => {
    try {
      await reativarServidor.mutateAsync();

      setModalAberto(false);
      const estado: EstadoNavegacaoVacancia = { rfReativado: rf };
      navigate(CAMINHOS.cadastroAtualizacaoRF, {
        replace: true,
        state: estado,
      });
    } catch {
      notificacao.erro({
        titulo: "Erro",
        texto: "Não conseguimos reativar o perfil. Por favor, tente novamente!",
      });
    }
  }, [rf, navigate, notificacao, reativarServidor]);

  return useMemo(
    () => ({
      modalAberto,
      reativando: reativarServidor.isPending,
      abrirModal,
      fecharModal,
      confirmarReativacao,
    }),
    [
      modalAberto,
      reativarServidor.isPending,
      abrirModal,
      fecharModal,
      confirmarReativacao,
    ],
  );
}

export default useReativarPerfil;
