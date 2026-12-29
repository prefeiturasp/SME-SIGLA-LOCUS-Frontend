import { useQuery } from "@tanstack/react-query";
import { API } from "@/servicos";

export function useGetOpcoesServidor() {
  return useQuery({
    queryKey: ["opcoes-servidor"],
    queryFn: () => API.Servidores.obterOpcoesServidor(),
    staleTime: Infinity,
  });
}

export default useGetOpcoesServidor;
