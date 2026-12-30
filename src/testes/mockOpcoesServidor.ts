import type { OpcoesServidor } from "@/servicos/recursos/servidores";

export const OPCOES_SERVIDOR: OpcoesServidor = {
  situacao_funcional: [
    { value: "ATIVO", label: "Ativo" },
    { value: "ENCERRADO", label: "Encerrado" },
  ],
  atividade: [
    { value: "REGÊNCIA", label: "Regência" },
    { value: "POED", label: "POED" },
  ],
  tipo_vaga_ocupada: [{ value: "VAGA_DEFINITIVA", label: "Vaga definitiva" }],
  tipo_lotacao: [{ value: "DEFINITIVA", label: "Definitiva" }],
  readaptacao_tipo_laudo: [{ value: "TEMPORÁRIO", label: "Temporário" }],
  readaptacao_atividade: [{ value: "DOCENTE", label: "Docente" }],
};
