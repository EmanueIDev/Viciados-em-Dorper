"use client";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faFilter,
  faMagnifyingGlass,
  faRotateRight,
} from "@fortawesome/free-solid-svg-icons";

type OvelhaFilterProps = {
  busca: string;
  onBuscaChange: (novaBusca: string) => void;
  raca: string;
  onRacaChange: (novaRaca: string) => void;
  status: string;
  onStatusChange: (novoStatus: string) => void;
  racasDisponiveis: string[];
  onLimparFiltros: () => void;
};

export function OvelhaFilter({
  busca,
  onBuscaChange,
  raca,
  onRacaChange,
  status,
  onStatusChange,
  racasDisponiveis,
  onLimparFiltros,
}: OvelhaFilterProps) {
  const temFiltroAtivo = busca.length > 0 || raca !== "" || status !== "todos";

  return (
    <div className="rounded-lg bg-dorper-black p-4 shadow-lg border border-dorper-cream/10">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        {/* Campo de Busca textual */}
        <div className="relative flex-1">
          <label htmlFor="buscaInput" className="sr-only">
            Buscar por nome ou brinco
          </label>
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-dorper-green">
            <FontAwesomeIcon icon={faMagnifyingGlass} />
          </div>
          <input
            id="buscaInput"
            type="search"
            value={busca}
            onChange={(e) => onBuscaChange(e.target.value)}
            placeholder="Buscar por brinco ou nome..."
            className="w-full rounded-lg border border-dorper-cream/20 bg-zinc-900/90 py-2.5 pl-10 pr-4 text-sm text-dorper-cream placeholder-dorper-cream/50 focus:border-dorper-green focus:outline-none focus:ring-1 focus:ring-dorper-green"
          />
        </div>

        {/* Filtros em Linha */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Filtro por Raça */}
          <div className="flex items-center gap-2">
            <label htmlFor="filtroRaca" className="text-xs font-semibold text-dorper-cream/70 flex items-center gap-1">
              <FontAwesomeIcon icon={faFilter} className="text-dorper-green" />
              Raça:
            </label>
            <select
              id="filtroRaca"
              value={raca}
              onChange={(e) => onRacaChange(e.target.value)}
              className="rounded-lg border border-dorper-cream/20 bg-zinc-900 px-3 py-2 text-xs font-medium text-dorper-cream focus:border-dorper-green focus:outline-none"
            >
              <option value="">Todas as raças</option>
              {racasDisponiveis.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          {/* Filtro por Status */}
          <div className="flex items-center gap-2">
            <label htmlFor="filtroStatus" className="text-xs font-semibold text-dorper-cream/70">
              Status:
            </label>
            <select
              id="filtroStatus"
              value={status}
              onChange={(e) => onStatusChange(e.target.value)}
              className="rounded-lg border border-dorper-cream/20 bg-zinc-900 px-3 py-2 text-xs font-medium text-dorper-cream focus:border-dorper-green focus:outline-none"
            >
              <option value="todos">Todos</option>
              <option value="ativas">Ativas</option>
              <option value="inativas">Inativas</option>
            </select>
          </div>

          {/* Botão limpar filtros */}
          {temFiltroAtivo && (
            <button
              type="button"
              onClick={onLimparFiltros}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-dorper-cream/20 px-3 py-2 text-xs font-semibold text-dorper-cream/80 hover:bg-white/10"
              title="Limpar filtros"
            >
              <FontAwesomeIcon icon={faRotateRight} />
              Limpar
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
