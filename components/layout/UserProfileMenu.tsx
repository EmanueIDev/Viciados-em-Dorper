"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRightFromBracket,
  faCaretDown,
  faCircleUser,
  faHouse,
  faIdBadge,
  faList,
  faPlus,
  faRightToBracket,
  faUser,
  faUserShield,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { useAuth } from "@/contexts/AuthContext";

export function UserProfileMenu() {
  const { usuario, logout, carregando } = useAuth();
  const [menuAberto, setMenuAberto] = useState(false);
  const [modalPerfilAberto, setModalPerfilAberto] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Fecha o dropdown se clicar fora dele
  useEffect(() => {
    function handleClickFora(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setMenuAberto(false);
      }
    }
    document.addEventListener("mousedown", handleClickFora);
    return () => document.removeEventListener("mousedown", handleClickFora);
  }, []);

  if (carregando) {
    return (
      <div className="h-9 w-9 animate-pulse rounded-full bg-dorper-cream/20" />
    );
  }

  // Se não estiver autenticado, exibe botão de login
  if (!usuario) {
    return (
      <Link
        href="/"
        className="inline-flex items-center gap-2 rounded-lg bg-dorper-green px-3.5 py-1.5 text-xs font-bold text-dorper-cream shadow transition-all hover:bg-green-700 active:scale-95"
      >
        <FontAwesomeIcon icon={faRightToBracket} />
        <span>Entrar</span>
      </Link>
    );
  }

  // Extrai iniciais do nome para o avatar (ex: Emanuel Dev -> ED)
  const nomes = (usuario.nome || "Usuário").trim().split(" ");
  const iniciais =
    nomes.length > 1
      ? `${nomes[0][0]}${nomes[nomes.length - 1][0]}`.toUpperCase()
      : (nomes[0][0] || "U").toUpperCase();

  const primeiroNome = nomes[0];

  return (
    <div className="relative" ref={containerRef}>
      {/* Botão de Perfil no Header */}
      <button
        type="button"
        onClick={() => setMenuAberto(!menuAberto)}
        aria-expanded={menuAberto}
        aria-label="Menu do usuário"
        className="group flex cursor-pointer items-center gap-2.5 rounded-full border border-dorper-cream/20 bg-zinc-900/90 py-1 pl-1.5 pr-3 text-dorper-cream transition-all hover:border-dorper-green hover:bg-zinc-800"
      >
        {/* Avatar redondo com iniciais */}
        <div className="relative flex h-8 w-8 items-center justify-center rounded-full bg-dorper-green font-bold text-dorper-cream text-xs shadow-inner">
          {iniciais}
          {/* Bolinha indicadora de status Online */}
          <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-dorper-black bg-emerald-400" />
        </div>

        {/* Nome do usuário e caret */}
        <div className="hidden text-left sm:block">
          <span className="block text-xs font-bold leading-tight text-dorper-cream group-hover:text-dorper-green">
            {primeiroNome}
          </span>
          <span className="block text-[10px] text-dorper-cream/60 leading-tight">
            {usuario.cargo || "Gestor"}
          </span>
        </div>

        <FontAwesomeIcon
          icon={faCaretDown}
          className={`text-xs text-dorper-cream/60 transition-transform duration-200 ${
            menuAberto ? "rotate-180 text-dorper-green" : ""
          }`}
        />
      </button>

      {/* Dropdown Flutuante */}
      {menuAberto && (
        <div className="absolute right-0 top-full mt-2 w-72 rounded-2xl border border-dorper-cream/20 bg-zinc-950 p-2 shadow-2xl z-50 animate-in fade-in slide-in-from-top-2 duration-150">
          {/* Card com dados do usuário */}
          <div className="rounded-xl bg-zinc-900 p-3.5 border border-dorper-cream/10">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-dorper-green text-sm font-bold text-dorper-cream shadow">
                {iniciais}
              </div>
              <div className="overflow-hidden">
                <h4 className="truncate text-sm font-bold text-dorper-cream">
                  {usuario.nome}
                </h4>
                <p className="truncate text-xs text-dorper-cream/60">
                  {usuario.email}
                </p>
                <span className="mt-1 inline-flex items-center gap-1 rounded bg-dorper-green/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-dorper-green">
                  <FontAwesomeIcon icon={faUserShield} className="text-[9px]" />
                  {usuario.cargo || "Criador & Gestor"}
                </span>
              </div>
            </div>
          </div>

          {/* Links e Ações do Dropdown */}
          <div className="mt-2 space-y-1">
            <button
              type="button"
              onClick={() => {
                setMenuAberto(false);
                setModalPerfilAberto(true);
              }}
              className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold text-dorper-cream transition-colors hover:bg-white/10"
            >
              <FontAwesomeIcon icon={faUser} className="text-dorper-green text-xs" />
              <span>Ver Detalhes do Perfil</span>
            </button>

            <Link
              href="/home"
              onClick={() => setMenuAberto(false)}
              className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold text-dorper-cream transition-colors hover:bg-white/10"
            >
              <FontAwesomeIcon icon={faHouse} className="text-dorper-green text-xs" />
              <span>Painel do Rebanho</span>
            </Link>

            <Link
              href="/ovelhas"
              onClick={() => setMenuAberto(false)}
              className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold text-dorper-cream transition-colors hover:bg-white/10"
            >
              <FontAwesomeIcon icon={faList} className="text-dorper-green text-xs" />
              <span>Gestão de Ovelhas</span>
            </Link>

            <Link
              href="/ovelhas/cadastro"
              onClick={() => setMenuAberto(false)}
              className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold text-dorper-cream transition-colors hover:bg-white/10"
            >
              <FontAwesomeIcon icon={faPlus} className="text-dorper-green text-xs" />
              <span>Cadastrar Novo Animal</span>
            </Link>
          </div>

          {/* Divisor */}
          <div className="my-1.5 border-t border-dorper-cream/10" />

          {/* Botão de Logout */}
          <button
            type="button"
            onClick={() => {
              setMenuAberto(false);
              logout();
            }}
            className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-bold text-red-400 transition-colors hover:bg-red-500/15"
          >
            <FontAwesomeIcon icon={faArrowRightFromBracket} />
            <span>Sair do Sistema</span>
          </button>
        </div>
      )}

      {/* Modal de Detalhes do Perfil */}
      {modalPerfilAberto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-md rounded-2xl border border-dorper-cream/20 bg-dorper-black p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-dorper-cream/10 pb-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-dorper-green">
                <FontAwesomeIcon icon={faIdBadge} />
                <span>Perfil do Usuário</span>
              </div>
              <button
                type="button"
                onClick={() => setModalPerfilAberto(false)}
                className="rounded-lg p-2 text-dorper-cream/60 hover:bg-white/10 hover:text-dorper-cream"
              >
                <FontAwesomeIcon icon={faXmark} />
              </button>
            </div>

            <div className="mt-5 flex flex-col items-center text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-dorper-green text-2xl font-bold text-dorper-cream shadow-lg">
                {iniciais}
              </div>
              <h3 className="mt-3 text-lg font-bold text-dorper-cream">
                {usuario.nome}
              </h3>
              <p className="text-sm text-dorper-cream/70">{usuario.email}</p>
              <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-dorper-green/20 px-3 py-0.5 text-xs font-semibold text-dorper-green">
                {usuario.cargo || "Criador & Gestor"}
              </span>
            </div>

            <div className="mt-6 space-y-3 rounded-xl border border-dorper-cream/10 bg-zinc-900/60 p-4 text-xs">
              <div className="flex justify-between">
                <span className="text-dorper-cream/60">ID do Usuário:</span>
                <span className="font-mono text-dorper-cream">{usuario.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-dorper-cream/60">Status da Conta:</span>
                <span className="font-semibold text-emerald-400">Ativa & Conectada</span>
              </div>
              <div className="flex justify-between">
                <span className="text-dorper-cream/60">Membro desde:</span>
                <span className="text-dorper-cream">
                  {usuario.criadoEm
                    ? new Date(usuario.criadoEm).toLocaleDateString("pt-BR")
                    : "Novembro de 2026"}
                </span>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setModalPerfilAberto(false)}
                className="rounded-lg border border-dorper-cream/20 px-4 py-2 text-xs font-semibold text-dorper-cream hover:bg-white/10"
              >
                Fechar
              </button>
              <button
                type="button"
                onClick={() => {
                  setModalPerfilAberto(false);
                  logout();
                }}
                className="rounded-lg bg-dorper-red px-4 py-2 text-xs font-bold text-dorper-cream hover:bg-red-700"
              >
                Sair da Conta
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
