import { http } from "@/servicos/http";
import { servidoresExemplo } from "@/paginas/BuscaServidorRF/dados/dadosEstaticos";
import type { ServidorResumo } from "@/servicos/recursos/servidores";

function filtrarServidoresDeExemplo(termo: string): ServidorResumo[] {
  const limpo = termo.trim();
  if (!limpo) return [];
  const digitos = limpo.replace(/\D/g, "");
  if (digitos && /^[\d.\-\s]+$/.test(limpo)) {
    return servidoresExemplo.filter(
      (servidor) =>
        servidor.rf.startsWith(digitos) || servidor.cpf.startsWith(digitos),
    );
  }
  const nome = limpo
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
  return servidoresExemplo
    .filter((servidor) =>
      servidor.nome
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .includes(nome),
    )
    .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
}

/** Simula no `http.get` a busca do BFF usando os servidores de exemplo. */
export function simularBuscaDeServidoresNoHttp(): void {
  const httpMock = jest.mocked(http);
  httpMock.get.mockImplementation(async (_url, config) => {
    const params = config?.params as { search?: string } | undefined;
    const termo = String(params?.search ?? "");
    const resultados = filtrarServidoresDeExemplo(termo).map((servidor) => ({
      registro_funcional: servidor.rf,
      nome: servidor.nome,
      cpf: servidor.cpf,
    }));
    return { data: { results: resultados } };
  });
}
