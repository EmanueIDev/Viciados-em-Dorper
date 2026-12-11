"use client";

import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";
import {
  AtualizarContaPayload,
  CadastroUsuario,
  LoginCredenciais,
  Usuario,
} from "@/entities/usuario";
import {
  atualizarContaUsuario,
  cadastrarNovoUsuario,
  loginUsuario,
} from "@/services/authApi";

const STORAGE_KEY = "dorper_auth_usuario";
const AUTH_EVENT = "dorper-auth-change";

type AuthContextType = {
  usuario: Usuario | null;
  carregando: boolean;
  login: (credenciais: LoginCredenciais) => Promise<Usuario>;
  cadastrar: (dados: CadastroUsuario) => Promise<Usuario>;
  logout: () => void;
  atualizarPerfil: (dados: Partial<Usuario>) => void;
  atualizarConta: (dados: Omit<AtualizarContaPayload, "id">) => Promise<Usuario>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function getSnapshot(): string | null | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function getServerSnapshot(): string | null | undefined {
  return undefined;
}

function subscribe(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handleStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) callback();
  };
  window.addEventListener("storage", handleStorage);
  window.addEventListener(AUTH_EVENT, callback);
  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(AUTH_EVENT, callback);
  };
}

function salvarUsuarioNoStorage(usuario: Usuario | null) {
  try {
    if (usuario) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(usuario));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Ignora erro de acesso ao localStorage
  }
  window.dispatchEvent(new Event(AUTH_EVENT));
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth deve ser usado dentro de AuthProvider");
  }
  return context;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const rawUsuario = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  const carregando = rawUsuario === undefined;

  const usuario = useMemo<Usuario | null>(() => {
    if (!rawUsuario) return null;
    try {
      const parsed = JSON.parse(rawUsuario);
      return parsed && parsed.email ? (parsed as Usuario) : null;
    } catch {
      return null;
    }
  }, [rawUsuario]);

  const login = useCallback(async (credenciais: LoginCredenciais): Promise<Usuario> => {
    const usuarioAutenticado = await loginUsuario(credenciais);
    salvarUsuarioNoStorage(usuarioAutenticado);
    return usuarioAutenticado;
  }, []);

  const cadastrar = useCallback(async (dados: CadastroUsuario): Promise<Usuario> => {
    const usuarioCriado = await cadastrarNovoUsuario(dados);
    salvarUsuarioNoStorage(usuarioCriado);
    return usuarioCriado;
  }, []);

  const logout = useCallback(() => {
    salvarUsuarioNoStorage(null);
    router.push("/");
  }, [router]);

  const atualizarPerfil = useCallback(
    (dados: Partial<Usuario>) => {
      if (!usuario) return;
      salvarUsuarioNoStorage({ ...usuario, ...dados });
    },
    [usuario]
  );

  const atualizarConta = useCallback(
    async (dados: Omit<AtualizarContaPayload, "id">): Promise<Usuario> => {
      if (!usuario?.id) {
        throw new Error("Você precisa estar logado para alterar os dados da conta.");
      }

      const usuarioAtualizado = await atualizarContaUsuario({
        ...dados,
        id: usuario.id,
      });
      salvarUsuarioNoStorage(usuarioAtualizado);
      return usuarioAtualizado;
    },
    [usuario]
  );

  return (
    <AuthContext.Provider
      value={{
        usuario,
        carregando,
        login,
        cadastrar,
        logout,
        atualizarPerfil,
        atualizarConta,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
