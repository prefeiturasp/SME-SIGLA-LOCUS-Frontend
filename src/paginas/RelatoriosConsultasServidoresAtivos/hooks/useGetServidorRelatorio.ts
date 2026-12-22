import { useQuery } from "@tanstack/react-query";
import { API } from "@/servicos";

export const chaveConsultaServidorRelatorio = (rf: string) =>
  ["servidor-relatorio", rf] as const;

export function useGetServidorRelatorio(rf: string) {
  return useQuery({
    queryKey: chaveConsultaServidorRelatorio(rf),
    queryFn: () => API.Servidores.obterServidorAtivo(rf).response,
    enabled: Boolean(rf),
  });
}

export default useGetServidorRelatorio;
