import { useQuery } from "@tanstack/react-query";
import { API } from "@/servicos";

export const chaveConsultaHistoricoAtualizacoes = (rf: string) =>
  ["historico-atualizacoes", rf] as const;

export function useGetHistoricoAtualizacoes(rf: string, habilitado: boolean) {
  return useQuery({
    queryKey: chaveConsultaHistoricoAtualizacoes(rf),
    queryFn: () => API.Servidores.obterHistoricoAtualizacoes(rf).response,
    enabled: Boolean(rf) && habilitado,
  });
}

export default useGetHistoricoAtualizacoes;
