"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBriefcase,
  faCircleCheck,
  faCircleExclamation,
  faEnvelope,
  faFloppyDisk,
  faGear,
  faLock,
  faLockOpen,
  faMoon,
  faPalette,
  faRightToBracket,
  faSun,
  faUser,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { Button } from "@/components/ui/Button";

type SettingsModalProps = {
  onClose: () => void;
};

type AbaConfiguracao = "conta" | "aparencia";

export function SettingsModal({ onClose }: SettingsModalProps) {
  const { usuario, atualizarConta } = useAuth();
  const { tema, definirTema } = useTheme();

  const [abaAtiva, setAbaAtiva] = useState<AbaConfiguracao>("conta");
  const [nome, setNome] = useState(usuario?.nome ?? "");
  const [email, setEmail] = useState(usuario?.email ?? "");
  const [cargo, setCargo] = useState(usuario?.cargo ?? "Criador & Gestor");
  const [senhaAtual, setSenhaAtual] = useState("");
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmarNovaSenha, setConfirmarNovaSenha] = useState("");

  const [salvando, setSalvando] = useState(false);
  const [mensagemSucesso, setMensagemSucesso] = useState("");
  const [mensagemErro, setMensagemErro] = useState("");

  // Fecha com tecla Escape
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  async function handleSalvarConta(e: FormEvent) {
    e.preventDefault();
    setMensagemErro("");
    setMensagemSucesso("");

    const nomeTrim = nome.trim();
    const emailTrim = email.trim().toLowerCase();
    const cargoTrim = cargo.trim();

    if (!nomeTrim) {
      setMensagemErro("Informe o seu nome completo.");
      return;
    }

    if (!emailTrim || !emailTrim.includes("@")) {
      setMensagemErro("Informe um endereço de email válido.");
      return;
    }

    if (novaSenha) {
      if (!senhaAtual) {
        setMensagemErro("Informe a sua senha atual para definir uma nova senha.");
        return;
      }
      if (novaSenha.length < 6) {
        setMensagemErro("A nova senha deve ter no mínimo 6 caracteres.");
        return;
      }
      if (novaSenha !== confirmarNovaSenha) {
        setMensagemErro("A nova senha e a confirmação não coincidem.");
        return;
      }
    }

    setSalvando(true);
    try {
      await atualizarConta({
        nome: nomeTrim,
        email: emailTrim,
        cargo: cargoTrim || "Criador & Gestor",
        ...(novaSenha ? { senhaAtual, novaSenha } : {}),
      });

      setSenhaAtual("");
      setNovaSenha("");
      setConfirmarNovaSenha("");
      setMensagemSucesso("Dados da conta atualizados com sucesso!");
    } catch (error) {
      setMensagemErro(
        error instanceof Error
          ? error.message
          : "Não foi possível atualizar os dados da conta."
      );
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative flex max-h-[90vh] w-full max-w-lg flex-col rounded-2xl border border-dorper-cream/20 bg-dorper-black p-6 shadow-2xl">
        {/* Cabeçalho */}
        <div className="flex items-start justify-between border-b border-dorper-cream/10 pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-dorper-green">
              <FontAwesomeIcon icon={faGear} />
              Preferências do Sistema
            </span>
            <h2 className="mt-1 text-xl font-bold text-dorper-cream">
              Configurações
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar configurações"
            className="cursor-pointer rounded-lg p-2 text-dorper-cream/60 transition-colors hover:bg-white/10 hover:text-dorper-cream"
          >
            <FontAwesomeIcon icon={faXmark} size="lg" />
          </button>
        </div>

        {/* Abas de Navegação */}
        <div
          role="tablist"
          aria-label="Seções de configuração"
          className="mt-4 grid grid-cols-2 gap-2 rounded-xl border border-dorper-cream/10 bg-zinc-900/70 p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={abaAtiva === "conta"}
            onClick={() => {
              setAbaAtiva("conta");
              setMensagemErro("");
              setMensagemSucesso("");
            }}
            className={`flex cursor-pointer items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-bold transition-all ${
              abaAtiva === "conta"
                ? "bg-dorper-green text-dorper-cream shadow"
                : "text-dorper-cream/70 hover:text-dorper-cream"
            }`}
          >
            <FontAwesomeIcon icon={faUser} />
            Dados da Conta
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={abaAtiva === "aparencia"}
            onClick={() => setAbaAtiva("aparencia")}
            className={`flex cursor-pointer items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-bold transition-all ${
              abaAtiva === "aparencia"
                ? "bg-dorper-green text-dorper-cream shadow"
                : "text-dorper-cream/70 hover:text-dorper-cream"
            }`}
          >
            <FontAwesomeIcon icon={faPalette} />
            Aparência (Tema)
          </button>
        </div>

        {/* Conteúdo */}
        <div className="mt-4 flex-1 overflow-y-auto pr-1">
          {abaAtiva === "conta" ? (
            !usuario ? (
              <div className="rounded-xl border border-dashed border-dorper-cream/20 bg-zinc-900/50 p-6 text-center">
                <p className="text-sm text-dorper-cream/80">
                  Faça login na sua conta para editar nome, email, cargo e senha.
                </p>
                <Link
                  href="/"
                  onClick={onClose}
                  className="mt-4 inline-flex items-center gap-2 rounded-lg bg-dorper-green px-4 py-2 text-xs font-bold text-dorper-cream hover:bg-green-700"
                >
                  <FontAwesomeIcon icon={faRightToBracket} />
                  Ir para o Login
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSalvarConta} className="space-y-4">
                {mensagemSucesso && (
                  <div
                    role="alert"
                    className="flex items-center gap-2 rounded-lg border border-green-500/40 bg-green-500/20 p-3 text-xs text-green-300"
                  >
                    <FontAwesomeIcon icon={faCircleCheck} />
                    <span>{mensagemSucesso}</span>
                  </div>
                )}

                {mensagemErro && (
                  <div
                    role="alert"
                    className="flex items-center gap-2 rounded-lg border border-red-500/40 bg-red-500/20 p-3 text-xs text-red-300"
                  >
                    <FontAwesomeIcon icon={faCircleExclamation} />
                    <span>{mensagemErro}</span>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="configNome"
                    className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-dorper-cream/80"
                  >
                    <FontAwesomeIcon icon={faUser} className="text-dorper-green" />
                    Nome Completo
                  </label>
                  <input
                    id="configNome"
                    type="text"
                    value={nome}
                    onChange={(e) => {
                      setNome(e.target.value);
                      setMensagemErro("");
                      setMensagemSucesso("");
                    }}
                    placeholder="Seu nome completo"
                    required
                    className="w-full rounded-lg border border-dorper-cream/20 bg-zinc-900 px-3.5 py-2.5 text-sm text-dorper-cream placeholder-dorper-cream/40 focus:border-dorper-green focus:outline-none focus:ring-1 focus:ring-dorper-green"
                  />
                </div>

                <div>
                  <label
                    htmlFor="configEmail"
                    className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-dorper-cream/80"
                  >
                    <FontAwesomeIcon icon={faEnvelope} className="text-dorper-green" />
                    Email de Acesso
                  </label>
                  <input
                    id="configEmail"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setMensagemErro("");
                      setMensagemSucesso("");
                    }}
                    placeholder="exemplo@dorper.com"
                    required
                    className="w-full rounded-lg border border-dorper-cream/20 bg-zinc-900 px-3.5 py-2.5 text-sm text-dorper-cream placeholder-dorper-cream/40 focus:border-dorper-green focus:outline-none focus:ring-1 focus:ring-dorper-green"
                  />
                </div>

                <div>
                  <label
                    htmlFor="configCargo"
                    className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-dorper-cream/80"
                  >
                    <FontAwesomeIcon icon={faBriefcase} className="text-dorper-green" />
                    Cargo / Função
                  </label>
                  <input
                    id="configCargo"
                    type="text"
                    value={cargo}
                    onChange={(e) => {
                      setCargo(e.target.value);
                      setMensagemErro("");
                      setMensagemSucesso("");
                    }}
                    placeholder="Ex.: Criador & Gestor"
                    className="w-full rounded-lg border border-dorper-cream/20 bg-zinc-900 px-3.5 py-2.5 text-sm text-dorper-cream placeholder-dorper-cream/40 focus:border-dorper-green focus:outline-none focus:ring-1 focus:ring-dorper-green"
                  />
                </div>

                {/* Alteração opcional de senha */}
                <div className="space-y-3 rounded-xl border border-dorper-cream/10 bg-zinc-900/60 p-4">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-dorper-cream">
                      Alterar Senha (opcional)
                    </h3>
                    <p className="text-[11px] text-dorper-cream/60">
                      Preencha apenas se desejar trocar sua senha atual.
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="configSenhaAtual"
                      className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-dorper-cream/80"
                    >
                      <FontAwesomeIcon icon={faLock} className="text-dorper-green" />
                      Senha Atual
                    </label>
                    <input
                      id="configSenhaAtual"
                      type="password"
                      value={senhaAtual}
                      onChange={(e) => {
                        setSenhaAtual(e.target.value);
                        setMensagemErro("");
                        setMensagemSucesso("");
                      }}
                      placeholder="Digite sua senha atual"
                      className="w-full rounded-lg border border-dorper-cream/20 bg-zinc-950 px-3.5 py-2 text-sm text-dorper-cream placeholder-dorper-cream/40 focus:border-dorper-green focus:outline-none focus:ring-1 focus:ring-dorper-green"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="configNovaSenha"
                        className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-dorper-cream/80"
                      >
                        <FontAwesomeIcon icon={faLockOpen} className="text-dorper-green" />
                        Nova Senha
                      </label>
                      <input
                        id="configNovaSenha"
                        type="password"
                        value={novaSenha}
                        onChange={(e) => {
                          setNovaSenha(e.target.value);
                          setMensagemErro("");
                          setMensagemSucesso("");
                        }}
                        placeholder="Mín. 6 dígitos"
                        minLength={6}
                        className="w-full rounded-lg border border-dorper-cream/20 bg-zinc-950 px-3.5 py-2 text-sm text-dorper-cream placeholder-dorper-cream/40 focus:border-dorper-green focus:outline-none focus:ring-1 focus:ring-dorper-green"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="configConfirmarSenha"
                        className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-dorper-cream/80"
                      >
                        <FontAwesomeIcon icon={faLockOpen} className="text-dorper-green" />
                        Confirmar Nova Senha
                      </label>
                      <input
                        id="configConfirmarSenha"
                        type="password"
                        value={confirmarNovaSenha}
                        onChange={(e) => {
                          setConfirmarNovaSenha(e.target.value);
                          setMensagemErro("");
                          setMensagemSucesso("");
                        }}
                        placeholder="Repita a nova senha"
                        minLength={6}
                        className="w-full rounded-lg border border-dorper-cream/20 bg-zinc-950 px-3.5 py-2 text-sm text-dorper-cream placeholder-dorper-cream/40 focus:border-dorper-green focus:outline-none focus:ring-1 focus:ring-dorper-green"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    disabled={salvando}
                    className="cursor-pointer rounded-lg border border-dorper-cream/20 px-4 py-2.5 text-xs font-semibold text-dorper-cream transition-colors hover:bg-white/10"
                  >
                    Fechar
                  </button>

                  <Button type="submit" disabled={salvando} className="py-2.5 text-sm">
                    <FontAwesomeIcon icon={faFloppyDisk} />
                    {salvando ? "Salvando..." : "Salvar Alterações"}
                  </Button>
                </div>
              </form>
            )
          ) : (
            <div className="space-y-4">
              <div className="rounded-xl border border-dorper-cream/10 bg-zinc-900/60 p-4">
                <h3 className="text-sm font-bold text-dorper-cream">
                  Tema da Interface
                </h3>
                <p className="mt-1 text-xs text-dorper-cream/60">
                  Escolha entre o modo claro padrão ou o modo escuro para conforto visual.
                </p>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => definirTema("claro")}
                    aria-pressed={tema === "claro"}
                    className={`flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all ${
                      tema === "claro"
                        ? "border-dorper-green bg-dorper-green/15 text-dorper-cream"
                        : "border-dorper-cream/15 bg-zinc-950/60 text-dorper-cream/70 hover:border-dorper-cream/30 hover:text-dorper-cream"
                    }`}
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-400/20 text-amber-300">
                      <FontAwesomeIcon icon={faSun} size="lg" />
                    </div>
                    <span className="text-sm font-bold">Modo Claro</span>
                    <span className="text-[11px] text-dorper-cream/60">
                      {tema === "claro" ? "Ativo no momento" : "Fundo claro Dorper"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => definirTema("escuro")}
                    aria-pressed={tema === "escuro"}
                    className={`flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all ${
                      tema === "escuro"
                        ? "border-dorper-green bg-dorper-green/15 text-dorper-cream"
                        : "border-dorper-cream/15 bg-zinc-950/60 text-dorper-cream/70 hover:border-dorper-cream/30 hover:text-dorper-cream"
                    }`}
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-400/20 text-indigo-300">
                      <FontAwesomeIcon icon={faMoon} size="lg" />
                    </div>
                    <span className="text-sm font-bold">Modo Escuro</span>
                    <span className="text-[11px] text-dorper-cream/60">
                      {tema === "escuro" ? "Ativo no momento" : "Fundo escuro noturno"}
                    </span>
                  </button>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="cursor-pointer rounded-lg border border-dorper-cream/20 px-4 py-2 text-xs font-semibold text-dorper-cream transition-colors hover:bg-white/10"
                >
                  Concluir
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
