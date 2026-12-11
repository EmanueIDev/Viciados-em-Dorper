"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRightToBracket,
  faCircleExclamation,
  faCircleUser,
  faInfoCircle,
  faLock,
} from "@fortawesome/free-solid-svg-icons";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { TextLink } from "@/components/ui/TextLink";
import { useAuth } from "@/contexts/AuthContext";

export function LoginForm() {
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [mensagemErro, setMensagemErro] = useState("");

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();

    if (!email.trim() || !senha) {
      setMensagemErro("Preencha todos os campos para entrar.");
      return;
    }

    setCarregando(true);
    setMensagemErro("");

    try {
      await login({ email: email.trim(), senha });
      router.push("/home");
    } catch (error) {
      setMensagemErro(
        error instanceof Error
          ? error.message
          : "Erro ao autenticar. Verifique suas credenciais."
      );
    } finally {
      setCarregando(false);
    }
  };

  return (
    <form onSubmit={handleLogin} className="space-y-5">
      {mensagemErro && (
        <div className="flex items-center gap-2 rounded-lg border border-red-500/40 bg-red-500/20 p-3 text-sm text-red-200">
          <FontAwesomeIcon icon={faCircleExclamation} className="text-red-400" />
          <span>{mensagemErro}</span>
        </div>
      )}

      <FormField
        id="email"
        label="Email ou Usuário"
        icone={faCircleUser}
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          setMensagemErro("");
        }}
        placeholder="Digite seu email cadastrado"
        required
      />

      <FormField
        id="senha"
        label="Senha de Acesso"
        icone={faLock}
        type="password"
        value={senha}
        onChange={(e) => {
          setSenha(e.target.value);
          setMensagemErro("");
        }}
        placeholder="Digite sua senha"
        required
      />

      <Button type="submit" fullWidth disabled={carregando}>
        <FontAwesomeIcon icon={faArrowRightToBracket} />
        {carregando ? "Autenticando..." : "Acessar Sistema"}
      </Button>

      {/* Caixa de apoio com credencial de teste */}
      <div className="rounded-lg border border-dorper-cream/10 bg-zinc-900/60 p-3 text-xs text-dorper-cream/70">
        <div className="flex items-center gap-1.5 font-semibold text-dorper-green">
          <FontAwesomeIcon icon={faInfoCircle} />
          <span>Acesso Rápido de Demonstração:</span>
        </div>
        <p className="mt-1">
          Usuário: <code className="text-dorper-cream">emanuel@dorper.com</code> · Senha: <code className="text-dorper-cream">123456</code>
        </p>
      </div>

      <p className="mt-4 text-center text-sm text-dorper-cream">
        Não tem uma conta? <TextLink href="/cadastro">Cadastre-se</TextLink>
      </p>
    </form>
  );
}
