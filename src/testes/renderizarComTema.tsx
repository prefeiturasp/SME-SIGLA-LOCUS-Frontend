import { useState, type ReactElement, type ReactNode } from "react";
import { render, type RenderOptions } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { App as AntdApp, ConfigProvider } from "antd";
import { StyleProvider } from "@ant-design/cssinjs";
import { MemoryRouter, type InitialEntry } from "react-router-dom";
import { ThemeProvider } from "styled-components";
import { temaAntd } from "@/estilos/temas/temaAntd";
import { tema } from "@/estilos/tokens/tokens";


function ComTema({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider theme={tema}>
      <StyleProvider mock="server">{children}</StyleProvider>
    </ThemeProvider>
  );
}

/** Render com ThemeProvider — necessario para styled-components. */
export function renderizarComTema(
  ui: ReactElement,
  options?: Omit<RenderOptions, "wrapper">,
) {
  return render(ui, {
    wrapper: ({ children }) => <ComTema>{children}</ComTema>,
    ...options,
  });
}

export interface ComProvedoresProps {
  children: ReactNode;
  /** Rota inicial do MemoryRouter. */
  rota?: InitialEntry;
}

export function ComProvedores({ children, rota = "/" }: ComProvedoresProps) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: { queries: { retry: false } },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <ComTema>
        <ConfigProvider theme={temaAntd}>
          <AntdApp>
            <MemoryRouter initialEntries={[rota]}>{children}</MemoryRouter>
          </AntdApp>
        </ConfigProvider>
      </ComTema>
    </QueryClientProvider>
  );
}

export { ComTema };
