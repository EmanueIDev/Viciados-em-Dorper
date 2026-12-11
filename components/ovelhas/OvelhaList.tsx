"use client";

import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCircleExclamation,
  faPlus,
} from "@fortawesome/free-solid-svg-icons";
import { Ovelha } from "@/entities/ovelha";
import { OvelhaCard } from "@/components/ovelhas/OvelhaCard";

type OvelhaListProps = {
  ovelhas: Ovelha[];
  temFiltroAtivo?: boolean;
  onLimparFiltros?: () => void;
};

export function OvelhaList({
  ovelhas,
  temFiltroAtivo = false,
  onLimparFiltros,
}: OvelhaListProps) {
  if (ovelhas.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-dorper-cream/20 bg-dorper-black/40 p-12 text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-dorper-cream/10 text-dorper-green">
          <FontAwesomeIcon icon={faCircleExclamation} size="lg" />
        </div>
        <h3 className="text-xl font-bold text-dorper-cream">
          {temFiltroAtivo
            ? "Nenhuma ovelha encontrada para este filtro"
            : "Nenhuma ovelha cadastrada no momento"}
        </h3>
        <p className="mt-2 max-w-md text-sm text-dorper-cream/70">
          {temFiltroAtivo
            ? "Tente ajustar os termos de busca ou limpar os filtros para visualizar os outros animais."
            : "Adicione sua primeira ovelha para começar o controle zootécnico e sanitário do seu rebanho Dorper."}
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          {temFiltroAtivo && onLimparFiltros && (
            <button
              type="button"
              onClick={onLimparFiltros}
              className="cursor-pointer rounded-lg border border-dorper-cream/30 px-5 py-2.5 text-sm font-semibold text-dorper-cream transition-colors hover:bg-white/10"
            >
              Limpar filtros
            </button>
          )}

          <Link
            href="/ovelhas/cadastro"
            className="inline-flex items-center gap-2 rounded-lg bg-dorper-green px-5 py-2.5 text-sm font-bold text-dorper-cream transition-opacity hover:opacity-90"
          >
            <FontAwesomeIcon icon={faPlus} />
            Cadastrar Nova Ovelha
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {ovelhas.map((ovelha) => (
        <OvelhaCard key={ovelha.id ?? ovelha.brinco} ovelha={ovelha} />
      ))}
    </div>
  );
}
