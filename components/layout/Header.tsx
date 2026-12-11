"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  faBars,
  faBell,
  faGear,
  faHouse,
  faList,
  faPlus,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { IconButton } from "@/components/ui/IconButton";
import { Logo } from "@/components/layout/Logo";
import { UserProfileMenu } from "@/components/layout/UserProfileMenu";
import { SettingsModal } from "@/components/layout/SettingsModal";

type HeaderProps = {
  titulo: string;
};

export function Header({ titulo }: HeaderProps) {
  const [menuAberto, setMenuAberto] = useState(false);
  const [configuracoesAberto, setConfiguracoesAberto] = useState(false);
  const pathname = usePathname();

  const linksNavegacao = [
    { label: "Início", href: "/home", icone: faHouse },
    { label: "Rebanho de Ovelhas", href: "/ovelhas", icone: faList },
    { label: "Cadastrar Ovelha", href: "/ovelhas/cadastro", icone: faPlus },
  ];

  return (
    <header className="relative border-b border-dorper-cream/10 bg-dorper-black shadow-lg">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
        <div className="flex items-center space-x-4">
          <IconButton
            icone={menuAberto ? faXmark : faBars}
            label="Menu"
            expandido={menuAberto}
            onClick={() => setMenuAberto(!menuAberto)}
          />

          <Link href="/home" className="flex items-center gap-3 transition-opacity hover:opacity-90">
            <Logo className="h-10 md:h-12 w-auto" priority />
            <h1 className="hidden text-lg font-bold text-dorper-cream lg:block">
              {titulo}
            </h1>
          </Link>

          {/* Links de navegação direta no Desktop */}
          <nav className="hidden md:flex items-center gap-1 pl-4 border-l border-dorper-cream/20">
            {linksNavegacao.map((item) => {
              const ativo = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                    ativo
                      ? "bg-dorper-green text-dorper-cream"
                      : "text-dorper-cream/70 hover:bg-white/10 hover:text-dorper-cream"
                  }`}
                >
                  <FontAwesomeIcon icon={item.icone} className="text-xs" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center space-x-3">
          <IconButton icone={faBell} label="Notificações" notificacao />
          <IconButton
            icone={faGear}
            label="Configurações"
            expandido={configuracoesAberto}
            onClick={() => setConfiguracoesAberto(true)}
          />
          <UserProfileMenu />
        </div>
      </div>

      {/* Menu colapsável para Mobile e atalhos rápidos */}
      {menuAberto && (
        <div className="border-t border-dorper-cream/10 bg-zinc-950 px-4 py-4 md:hidden">
          <nav className="flex flex-col space-y-2">
            {linksNavegacao.map((item) => {
              const ativo = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuAberto(false)}
                  className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    ativo
                      ? "bg-dorper-green text-dorper-cream"
                      : "text-dorper-cream/80 hover:bg-zinc-800"
                  }`}
                >
                  <FontAwesomeIcon icon={item.icone} className="text-dorper-green" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      )}

      {configuracoesAberto && (
        <SettingsModal onClose={() => setConfiguracoesAberto(false)} />
      )}
    </header>
  );
}
