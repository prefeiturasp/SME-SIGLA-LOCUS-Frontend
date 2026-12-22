import { useQuery, useQueryClient } from "@tanstack/react-query";
import { API } from "@/servicos";
import type { ConsultaServidores } from "@/servicos/recursos/servidores";
import { mapearServidorRelatorio } from "../dados/mapearServidorRelatorio";

export const chaveConsultaServidoresRelatorio = (
  consulta: ConsultaServidores | null,
) => ["relatorio-servidores", consulta] as const;

export const chaveUltimaListagemServidores = (
  status: ConsultaServidores["status"],
) => ["relatorio-servidores-ultima", status] as const;

export function useGetServidoresRelatorio(consulta: ConsultaServidores | null) {
  const clienteConsultas = useQueryClient();

  return useQuery({
    queryKey: chaveConsultaServidoresRelatorio(consulta),
    queryFn: async () => {
      const paginaApi = await API.Servidores.listarServidores(consulta!)
        .response;
      const pagina = {
        count: paginaApi.count,
        next: paginaApi.next,
        previous: paginaApi.previous,
        results: paginaApi.results.map(mapearServidorRelatorio),
      };
      clienteConsultas.setQueryData(
        chaveUltimaListagemServidores(consulta!.status),
        pagina,
      );
      return pagina;
    },
    enabled: Boolean(consulta),
    placeholderData: (anterior) => anterior,
  });
}

export default useGetServidoresRelatorio;
