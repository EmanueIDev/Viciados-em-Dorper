"use client";

import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useSyncExternalStore,
} from "react";

export type Tema = "claro" | "escuro";

const STORAGE_KEY = "dorper_tema";
const TEMA_EVENT = "dorper-tema-change";

type ThemeContextType = {
  tema: Tema;
  definirTema: (novoTema: Tema) => void;
  alternarTema: () => void;
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

function getSnapshot(): Tema {
  if (typeof window === "undefined") return "claro";
  try {
    const salvo = localStorage.getItem(STORAGE_KEY);
    return salvo === "escuro" ? "escuro" : "claro";
  } catch {
    return "claro";
  }
}

function getServerSnapshot(): Tema {
  return "claro";
}

function subscribe(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handleStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) callback();
  };
  window.addEventListener("storage", handleStorage);
  window.addEventListener(TEMA_EVENT, callback);
  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(TEMA_EVENT, callback);
  };
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme deve ser usado dentro de ThemeProvider");
  }
  return context;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const tema = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", tema === "escuro");
  }, [tema]);

  const definirTema = useCallback((novoTema: Tema) => {
    try {
      localStorage.setItem(STORAGE_KEY, novoTema);
    } catch {
      // Ignora erro de localStorage
    }
    window.dispatchEvent(new Event(TEMA_EVENT));
  }, []);

  const alternarTema = useCallback(() => {
    definirTema(tema === "escuro" ? "claro" : "escuro");
  }, [tema, definirTema]);

  return (
    <ThemeContext.Provider value={{ tema, definirTema, alternarTema }}>
      {children}
    </ThemeContext.Provider>
  );
}
