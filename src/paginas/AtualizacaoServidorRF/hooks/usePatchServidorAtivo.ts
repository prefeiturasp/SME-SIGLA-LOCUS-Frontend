import { useMutation, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { useNotificacao } from "@/hooks/useNotificacao";
import { API } from "@/servicos";
import {
  ErroCadastroDesatualizado,
  type ServidorAtivo,
} from "@/servicos/recursos/servidores";
import { chaveConsultaCadastroAtivo } from "./useGetServidorAtivo";

export function extrairErrosDeValidacao(erro: unknown): Record<string, string> {
  if (!isAxiosError(erro) || !erro.response || erro.response.status !== 400) {
    return {};
  }
  const dados = erro.response.data;
  if (!dados || typeof dados !== "object") return {};

  const erros: Record<string, string> = {};
  for (const [campo, valor] of Object.entries(dados)) {
    if (Array.isArray(valor) && typeof valor[0] === "string") {
      erros[campo] = valor[0];
    } else if (typeof valor === "string") {
      erros[campo] = valor;
    }
  }
  return erros;
}

export function usePatchServidorAtivo(rf: string) {
  const clienteConsultas = useQueryClient();
  const notificacao = useNotificacao();

  return useMutation({
    mutationFn: (camposAlterados: Partial<ServidorAtivo>) =>
      API.Servidores.atualizarServidorAtivo(rf, camposAlterados).response,
    onSuccess: (cadastroAtualizado) => {
      clienteConsultas.setQueryData(
        chaveConsultaCadastroAtivo(rf),
        cadastroAtualizado,
      );
    },
    onError: (erro) => {
      if (erro instanceof ErroCadastroDesatualizado) return;
      if (Object.keys(extrairErrosDeValidacao(erro)).length > 0) return;

      notificacao.erro({
        titulo: "Erro",
        texto:
          "Não conseguimos salvar a atualização. Por favor, tente novamente!",
      });
    },
  });
}

export default usePatchServidorAtivo;
