import { useQuery } from "@tanstack/react-query";
import { API } from "@/servicos";

export const chaveConsultaCadastroAtivo = (rf: string) =>
  ["servidor-ativo", rf] as const;

export function useGetServidorAtivo(rf: string) {
  return useQuery({
    queryKey: chaveConsultaCadastroAtivo(rf),
    queryFn: () => API.Servidores.obterServidorAtivo(rf).response,
    enabled: Boolean(rf),
  });
}

export default useGetServidorAtivo;
