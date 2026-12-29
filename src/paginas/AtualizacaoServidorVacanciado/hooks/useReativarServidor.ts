import { useMutation, useQueryClient } from "@tanstack/react-query";
import { chaveConsultaCadastroAtivo } from "@/paginas/AtualizacaoServidorRF/hooks/useGetServidorAtivo";
import { API } from "@/servicos";

export function useReativarServidor(rf: string) {
  const clienteConsultas = useQueryClient();

  return useMutation({
    mutationFn: () => API.Servidores.reativarServidor(rf).response,
    onSuccess: (servidorReativado) => {
      clienteConsultas.setQueryData(
        chaveConsultaCadastroAtivo(rf),
        servidorReativado,
      );
    },
  });
}

export default useReativarServidor;
