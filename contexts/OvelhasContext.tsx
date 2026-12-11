"use client";

import { useAuth } from "@/contexts/AuthContext";
import { Ovelha } from "@/entities/ovelha";
import { Vacina } from "@/entities/vacina";
import {
  atualizarOvelha,
  atualizarVacinas,
  buscarOvelhas,
  criarOvelha,
  excluirOvelha,
} from "@/services/ovelhasApi";
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

const LEGACY_LOCAL_STORAGE_KEY = "dorper_ovelhas_data_v3";

function getLocalStorageKey(usuarioId: string): string {
  return `dorper_ovelhas_data_v4_${usuarioId}`;
}

type OvelhasContextType = {
  ovelhas: Ovelha[];
  carregando: boolean;
  erro: string | null;
  modoOffline: boolean;
  carregarOvelhas: () => Promise<void>;
  adicionarOvelha: (ovelha: Ovelha) => Promise<void>;
  atualizarDadosOvelha: (brinco: string, dados: Partial<Ovelha>) => Promise<void>;
  removerOvelha: (brinco: string) => Promise<void>;
  registrarVacina: (brinco: string, vacina: Vacina) => Promise<void>;
  removerVacina: (brinco: string, indexVacina: number) => Promise<void>;
};

const OvelhasContext = createContext<OvelhasContextType | undefined>(undefined);

export function useOvelhas() {
  const context = useContext(OvelhasContext);

  if (!context) {
    throw new Error("useOvelhas deve ser usado dentro de OvelhasProvider");
  }

  return context;
}

export function OvelhasProvider({ children }: { children: ReactNode }) {
  const { usuario, carregando: carregandoAuth } = useAuth();
  const usuarioId = usuario?.id ?? null;

  const [ovelhasState, setOvelhasState] = useState<{
    ownerId: string | null;
    items: Ovelha[];
  }>({ ownerId: null, items: [] });
  const [carregandoState, setCarregandoState] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [modoOffline, setModoOffline] = useState(false);

  // Remove cache global legado para não vazar dados compartilhados entre contas
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      localStorage.removeItem(LEGACY_LOCAL_STORAGE_KEY);
    } catch {
      // Ignora erro de acesso ao localStorage
    }
  }, []);

  const carregarOvelhasLocais = useCallback((idUsuario: string): Ovelha[] => {
    if (typeof window === "undefined") return [];
    try {
      const salvo = localStorage.getItem(getLocalStorageKey(idUsuario));
      if (salvo) {
        const parsed = JSON.parse(salvo);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch {
      // Ignora erro de parse
    }
    return [];
  }, []);

  const salvarOvelhasLocais = useCallback(
    (idUsuario: string, novasOvelhas: Ovelha[]) => {
      if (typeof window === "undefined") return;
      try {
        localStorage.setItem(
          getLocalStorageKey(idUsuario),
          JSON.stringify(novasOvelhas)
        );
      } catch {
        // Ignora erro de quota do localStorage
      }
    },
    []
  );

  const atualizarOvelhasDoUsuario = useCallback(
    (idUsuario: string, updater: (atuais: Ovelha[]) => Ovelha[]) => {
      setOvelhasState((prev) => {
        const base = prev.ownerId === idUsuario ? prev.items : [];
        const atualizadas = updater(base);
        salvarOvelhasLocais(idUsuario, atualizadas);
        return { ownerId: idUsuario, items: atualizadas };
      });
    },
    [salvarOvelhasLocais]
  );

  const carregarOvelhas = useCallback(async () => {
    if (!usuarioId) {
      setOvelhasState({ ownerId: null, items: [] });
      setErro(null);
      setModoOffline(false);
      setCarregandoState(false);
      return;
    }

    setCarregandoState(true);
    setErro(null);

    try {
      const ovelhasDaApi = await buscarOvelhas(usuarioId);
      setOvelhasState({ ownerId: usuarioId, items: ovelhasDaApi });
      salvarOvelhasLocais(usuarioId, ovelhasDaApi);
      setModoOffline(false);
    } catch {
      const locais = carregarOvelhasLocais(usuarioId);
      setOvelhasState({ ownerId: usuarioId, items: locais });
      setModoOffline(true);
    } finally {
      setCarregandoState(false);
    }
  }, [usuarioId, carregarOvelhasLocais, salvarOvelhasLocais]);

  useEffect(() => {
    if (carregandoAuth || !usuarioId) {
      return;
    }

    const controller = new AbortController();

    void buscarOvelhas(usuarioId, controller.signal)
      .then((ovelhasDaApi) => {
        setOvelhasState({ ownerId: usuarioId, items: ovelhasDaApi });
        salvarOvelhasLocais(usuarioId, ovelhasDaApi);
        setModoOffline(false);
        setErro(null);
      })
      .catch((error) => {
        if (error instanceof Error && error.name === "AbortError") {
          return;
        }
        const locais = carregarOvelhasLocais(usuarioId);
        setOvelhasState({ ownerId: usuarioId, items: locais });
        setModoOffline(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setCarregandoState(false);
        }
      });

    return () => controller.abort();
  }, [carregandoAuth, usuarioId, carregarOvelhasLocais, salvarOvelhasLocais]);

  const ovelhas =
    usuarioId && ovelhasState.ownerId === usuarioId ? ovelhasState.items : [];
  const carregando =
    carregandoAuth ||
    (Boolean(usuarioId) &&
      (carregandoState || ovelhasState.ownerId !== usuarioId));
  const erroAtual =
    usuarioId && ovelhasState.ownerId === usuarioId ? erro : null;
  const modoOfflineAtual =
    usuarioId && ovelhasState.ownerId === usuarioId ? modoOffline : false;

  function exigirUsuarioAutenticado(): string {
    if (!usuarioId) {
      const error = new Error("Faça login para gerenciar as ovelhas da sua conta.");
      setErro(error.message);
      throw error;
    }
    return usuarioId;
  }

  async function adicionarOvelha(ovelha: Ovelha) {
    setErro(null);
    const idUsuarioAtual = exigirUsuarioAutenticado();

    try {
      const novaOvelha = await criarOvelha(
        { ...ovelha, usuarioId: idUsuarioAtual },
        idUsuarioAtual
      );
      atualizarOvelhasDoUsuario(idUsuarioAtual, (atuais) => [...atuais, novaOvelha]);
      setModoOffline(false);
    } catch {
      const ovelhaLocal: Ovelha = {
        ...ovelha,
        id: ovelha.id ?? `local-${Date.now()}`,
        usuarioId: idUsuarioAtual,
      };
      atualizarOvelhasDoUsuario(idUsuarioAtual, (atuais) => [...atuais, ovelhaLocal]);
      setModoOffline(true);
    }
  }

  async function removerOvelha(brinco: string) {
    setErro(null);
    const idUsuarioAtual = exigirUsuarioAutenticado();

    const ovelhaParaRemover = ovelhas.find((item) => item.brinco === brinco);
    try {
      await excluirOvelha(brinco, idUsuarioAtual, ovelhaParaRemover?.id);
    } catch {
      // Modo offline se API indisponível
    }

    atualizarOvelhasDoUsuario(idUsuarioAtual, (atuais) =>
      atuais.filter((item) => item.brinco !== brinco)
    );
  }

  async function atualizarDadosOvelha(brinco: string, dados: Partial<Ovelha>) {
    setErro(null);
    const idUsuarioAtual = exigirUsuarioAutenticado();

    const ovelha = ovelhas.find((item) => item.brinco === brinco);
    if (!ovelha) {
      const error = new Error(`Ovelha com brinco ${brinco} não encontrada.`);
      setErro(error.message);
      throw error;
    }

    try {
      const ovelhaAtualizada = await atualizarOvelha(
        brinco,
        dados,
        idUsuarioAtual,
        ovelha.id
      );
      atualizarOvelhasDoUsuario(idUsuarioAtual, (atuais) =>
        atuais.map((item) => (item.brinco === brinco ? ovelhaAtualizada : item))
      );
      setModoOffline(false);
    } catch {
      atualizarOvelhasDoUsuario(idUsuarioAtual, (atuais) =>
        atuais.map((item) =>
          item.brinco === brinco ? { ...item, ...dados } : item
        )
      );
      setModoOffline(true);
    }
  }

  async function registrarVacina(brinco: string, vacina: Vacina) {
    setErro(null);
    const idUsuarioAtual = exigirUsuarioAutenticado();

    const ovelha = ovelhas.find((item) => item.brinco === brinco);
    if (!ovelha) {
      const error = new Error(`Ovelha com brinco ${brinco} não encontrada.`);
      setErro(error.message);
      throw error;
    }

    const novasVacinas = [...ovelha.vacinas, vacina];

    try {
      const ovelhaAtualizada = await atualizarVacinas(
        brinco,
        novasVacinas,
        idUsuarioAtual,
        ovelha.id
      );
      atualizarOvelhasDoUsuario(idUsuarioAtual, (atuais) =>
        atuais.map((item) => (item.brinco === brinco ? ovelhaAtualizada : item))
      );
    } catch {
      atualizarOvelhasDoUsuario(idUsuarioAtual, (atuais) =>
        atuais.map((item) =>
          item.brinco === brinco ? { ...item, vacinas: novasVacinas } : item
        )
      );
    }
  }

  async function removerVacina(brinco: string, indexVacina: number) {
    setErro(null);
    const idUsuarioAtual = exigirUsuarioAutenticado();

    const ovelha = ovelhas.find((item) => item.brinco === brinco);
    if (!ovelha) {
      const error = new Error(`Ovelha com brinco ${brinco} não encontrada.`);
      setErro(error.message);
      throw error;
    }

    const novasVacinas = ovelha.vacinas.filter((_, i) => i !== indexVacina);

    try {
      const ovelhaAtualizada = await atualizarVacinas(
        brinco,
        novasVacinas,
        idUsuarioAtual,
        ovelha.id
      );
      atualizarOvelhasDoUsuario(idUsuarioAtual, (atuais) =>
        atuais.map((item) => (item.brinco === brinco ? ovelhaAtualizada : item))
      );
    } catch {
      atualizarOvelhasDoUsuario(idUsuarioAtual, (atuais) =>
        atuais.map((item) =>
          item.brinco === brinco ? { ...item, vacinas: novasVacinas } : item
        )
      );
    }
  }

  return (
    <OvelhasContext.Provider
      value={{
        ovelhas,
        carregando,
        erro: erroAtual,
        modoOffline: modoOfflineAtual,
        carregarOvelhas,
        adicionarOvelha,
        atualizarDadosOvelha,
        removerOvelha,
        registrarVacina,
        removerVacina,
      }}
    >
      {children}
    </OvelhasContext.Provider>
  );
}
