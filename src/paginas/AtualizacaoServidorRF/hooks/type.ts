import type { Dayjs } from "dayjs";
import type { UseFormReturn } from "react-hook-form";
import type { RegistroAtualizacao } from "../dados/dadosEstaticos";
import type { FormServidorAtivo } from "../dados/mapearServidorAtivo";

export interface DetalheServidor {
  form: UseFormReturn<FormServidorAtivo>;
  dadosServidor: FormServidorAtivo | null;
  formPronto: boolean;
  historico: RegistroAtualizacao[];
  painelHistoricoAberto: boolean;
  abrirPainelHistorico: () => void;
  fecharPainelHistorico: () => void;
  carregando: boolean;
  carregandoHistorico: boolean;
  erroHistorico?: string;
  salvando: boolean;
  possuiAlteracoes: boolean;
  erroCarregamento?: string;
  salvar: () => Promise<void>;
  recarregar: () => void;
}

export interface EstadoRegistrarAtualizacao {
  aberto: boolean;
  motivo?: string;
  dataDocumento: Dayjs | null;
  documento: string;
  erroMotivo?: string;
  erroDataDocumento?: string;
  abrir: () => void;
  fechar: () => void;
  alterarMotivo: (valor?: string) => void;
  alterarDataDocumento: (valor: Dayjs | null) => void;
  alterarDocumento: (valor: string) => void;
  registrar: () => void;
  registrando: boolean;
}
