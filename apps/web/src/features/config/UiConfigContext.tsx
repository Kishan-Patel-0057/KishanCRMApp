import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { UiConfig } from "@crmapp/shared";
import { apiFetch } from "../../lib/api.js";

interface UiConfigContextValue {
  config: UiConfig | null;
  loading: boolean;
  error: string | null;
}

const UiConfigContext = createContext<UiConfigContextValue | undefined>(undefined);

export function UiConfigProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<UiConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<UiConfig>("/ui-config")
      .then((response) => {
        setConfig(response);
        setError(null);
      })
      .catch((requestError) => {
        setError(requestError instanceof Error ? requestError.message : "Unable to load app configuration");
      })
      .finally(() => setLoading(false));
  }, []);

  return <UiConfigContext.Provider value={{ config, loading, error }}>{children}</UiConfigContext.Provider>;
}

export function useUiConfig() {
  const context = useContext(UiConfigContext);

  if (!context) {
    throw new Error("useUiConfig must be used inside UiConfigProvider");
  }

  return context;
}
