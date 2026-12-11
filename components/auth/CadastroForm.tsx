"use client";

import { ChangeEvent, FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCircleCheck,
  faCircleExclamation,
  faCircleUser,
  faEnvelope,
  faLock,
  faLockOpen,
  faUserPlus,
} from "@fortawesome/free-solid-svg-icons";
import { CadastroUsuario } from "@/entities/usuario";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { TextLink } from "@/components/ui/TextLink";
import { useAuth } from "@/contexts/AuthContext";

export function CadastroForm() {
  const router = useRouter();
  const { cadastrar } = useAuth();

  const [formData, setFormData] = useState<CadastroUsuario>({
    nome: "",
    email: "",
    senha: "",
    confirmarSenha: "",
  });

  const [carregando, setCarregando] = useState(false);
  const [mensagemErro, setMensagemErro] = useState("");
  const [mensagemSucesso, setMensagemSucesso] = useState("");

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setMensagemErro("");
  };

  const handleCadastro = async (e: FormEvent) => {
    e.preventDefault();

    const nome = formData.nome.trim();
    const email = formData.email.trim().toLowerCase();

    if (!nome) {
      setMensagemErro("Informe seu nome completo.");
      return;
    }

    if (!email || !email.includes("@")) {
      setMensagemErro("Informe um email válido.");
      return;
    }

    if (formData.senha.length < 6) {
      setMensagemErro("A senha deve ter no mínimo 6 caracteres.");
      return;
    }

    if (formData.senha !== formData.confirmarSenha) {
      setMensagemErro("As senhas não coincidem!");
      return;
    }

    setCarregando(true);
    setMensagemErro("");
    setMensagemSucesso("");

    try {
      await cadastrar({
        nome,
        email,
        senha: formData.senha,
        confirmarSenha: formData.confirmarSenha,
      });

      setMensagemSucesso("Conta cadastrada com sucesso! Redirecionando para o painel...");
      setTimeout(() => {
        router.push("/home");
      }, 1000);
    } catch (error) {
      setMensagemErro(
        error instanceof Error
          ? error.message
          : "Erro ao cadastrar usuário no banco de dados."
      );
    } finally {
      setCarregando(false);
    }
  };

  return (
    <form onSubmit={handleCadastro} className="space-y-4">
      {mensagemSucesso && (
        <div className="flex items-center gap-2 rounded-lg border border-green-500/40 bg-green-500/20 p-3 text-sm text-green-200">
          <FontAwesomeIcon icon={faCircleCheck} className="text-green-400" />
          <span>{mensagemSucesso}</span>
        </div>
      )}

      {mensagemErro && (
        <div className="flex items-center gap-2 rounded-lg border border-red-500/40 bg-red-500/20 p-3 text-sm text-red-200">
          <FontAwesomeIcon icon={faCircleExclamation} className="text-red-400" />
          <span>{mensagemErro}</span>
        </div>
      )}

      <FormField
        id="nome"
        label="Nome Completo"
        icone={faCircleUser}
        value={formData.nome}
        onChange={handleChange}
        placeholder="Digite seu nome completo"
        required
      />

      <FormField
        id="email"
        label="Email de Acesso"
        icone={faEnvelope}
        type="email"
        value={formData.email}
        onChange={handleChange}
        placeholder="exemplo@dorper.com"
        required
      />

      <FormField
        id="senha"
        label="Senha"
        icone={faLock}
        type="password"
        value={formData.senha}
        onChange={handleChange}
        placeholder="Crie uma senha segura (mínimo 6 dígitos)"
        minLength={6}
        required
      />

      <FormField
        id="confirmarSenha"
        label="Confirmar Senha"
        icone={faLockOpen}
        type="password"
        value={formData.confirmarSenha}
        onChange={handleChange}
        placeholder="Repita sua senha"
        minLength={6}
        required
      />

      <Button type="submit" fullWidth disabled={carregando}>
        <FontAwesomeIcon icon={faUserPlus} />
        {carregando ? "Cadastrando no banco..." : "Criar Minha Conta"}
      </Button>

      <p className="mt-4 text-center text-sm text-dorper-cream">
        Já tem uma conta? <TextLink href="/">Faça Login</TextLink>
      </p>
    </form>
  );
}
