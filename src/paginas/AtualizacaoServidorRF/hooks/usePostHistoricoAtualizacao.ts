import { useMutation, useQueryClient } from "@tanstack/react-query";
import { API } from "@/servicos";
import type { PayloadHistoricoAtualizacao } from "@/servicos/recursos/servidores";
import { chaveConsultaHistoricoAtualizacoes } from "./useGetHistoricoAtualizacoes";

export function usePostHistoricoAtualizacao(rf: string) {
  const clienteConsultas = useQueryClient();

  return useMutation({
    mutationFn: (payload: PayloadHistoricoAtualizacao) =>
      API.Servidores.criarHistoricoAtualizacao(rf, payload).response,
    onSuccess: () => {
      void clienteConsultas.invalidateQueries({
        queryKey: chaveConsultaHistoricoAtualizacoes(rf),
      });
    },
  });
}

export default usePostHistoricoAtualizacao;
