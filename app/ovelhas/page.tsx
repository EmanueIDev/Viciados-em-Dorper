"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowLeft,
  faPlus,
} from "@fortawesome/free-solid-svg-icons";
import { Header } from "@/components/layout/Header";
import { OvelhaResumo } from "@/components/ovelhas/OvelhaResumo";
import { OvelhaFilter } from "@/components/ovelhas/OvelhaFilter";
import { OvelhaList } from "@/components/ovelhas/OvelhaList";
import { useOvelhas } from "@/contexts/OvelhasContext";

export default function OvelhasPage() {
  const { ovelhas, carregando } = useOvelhas();
  const [busca, setBusca] = useState("");
  const [racaFiltro, setRacaFiltro] = useState("");
  const [statusFiltro, setStatusFiltro] = useState("todos");

  // Lista única de raças presentes no rebanho
  const racasDisponiveis = useMemo(() => {
    const set = new Set<string>();
    ovelhas.forEach((o) => {
      if (o.raca) set.add(o.raca);
    });
    return Array.from(set).sort();
  }, [ovelhas]);

  // Filtro composto
  const ovelhasFiltradas = useMemo(() => {
    return ovelhas.filter((ovelha) => {
      const matchBusca =
        busca.trim() === "" ||
        ovelha.nome.toLowerCase().includes(busca.toLowerCase().trim()) ||
        ovelha.brinco.toLowerCase().includes(busca.toLowerCase().trim());

      const matchRaca =
        racaFiltro === "" ||
        ovelha.raca.toLowerCase() === racaFiltro.toLowerCase();

      const matchStatus =
        statusFiltro === "todos" ||
        (statusFiltro === "ativas" && ovelha.status) ||
        (statusFiltro === "inativas" && !ovelha.status);

      return matchBusca && matchRaca && matchStatus;
    });
  }, [ovelhas, busca, racaFiltro, statusFiltro]);

  function handleLimparFiltros() {
    setBusca("");
    setRacaFiltro("");
    setStatusFiltro("todos");
  }

  const temFiltroAtivo =
    busca.trim().length > 0 || racaFiltro !== "" || statusFiltro !== "todos";

  return (
    <div className="min-h-screen bg-dorper-cream transition-colors dark:bg-zinc-950">
      <Header titulo="GET OVI — Gestão de Rebanhos" />

      <main className="mx-auto max-w-7xl px-4 py-8">
        {/* Cabeçalho da página */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <Link
                href="/home"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-dorper-black/70 hover:text-dorper-black hover:underline dark:text-dorper-cream/70 dark:hover:text-dorper-cream"
              >
                <FontAwesomeIcon icon={faArrowLeft} />
                Voltar para o Painel
              </Link>
              <span className="text-dorper-black/40 dark:text-dorper-cream/40">·</span>
              <span className="text-xs font-semibold uppercase tracking-wider text-dorper-green">
                Painel Dorper
              </span>
            </div>
            <h1 className="text-3xl font-extrabold text-dorper-black dark:text-dorper-cream">
              Gestão de Ovelhas
            </h1>
            <p className="mt-1 text-sm text-dorper-black/70 dark:text-dorper-cream/70">
              Acompanhe as informações individuais, sanitárias e produtivas dos animais do rebanho.
            </p>
          </div>

          <div>
            <Link
              href="/ovelhas/cadastro"
              className="inline-flex items-center gap-2 rounded-lg bg-dorper-green px-5 py-3 font-bold text-dorper-cream shadow-md transition-all hover:bg-green-700 active:scale-[0.99]"
            >
              <FontAwesomeIcon icon={faPlus} />
              Cadastrar Ovelha
            </Link>
          </div>
        </div>

        {/* Resumo com estatísticas */}
        <section className="mb-8">
          <OvelhaResumo ovelhas={ovelhas} />
        </section>

        {/* Filtros e Busca */}
        <section className="mb-6">
          <OvelhaFilter
            busca={busca}
            onBuscaChange={setBusca}
            raca={racaFiltro}
            onRacaChange={setRacaFiltro}
            status={statusFiltro}
            onStatusChange={setStatusFiltro}
            racasDisponiveis={racasDisponiveis}
            onLimparFiltros={handleLimparFiltros}
          />
        </section>

        {/* Listagem de Ovelhas */}
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-bold text-dorper-black dark:text-dorper-cream">
              Animais no Rebanho ({ovelhasFiltradas.length})
            </h2>
            {temFiltroAtivo && (
              <span className="text-xs font-medium text-dorper-black/60 dark:text-dorper-cream/60">
                Mostrando {ovelhasFiltradas.length} de {ovelhas.length} animais
              </span>
            )}
          </div>

          {carregando ? (
            <div className="flex h-40 items-center justify-center">
              <span className="text-sm font-semibold text-dorper-black/60 dark:text-dorper-cream/60">
                Carregando animais do rebanho...
              </span>
            </div>
          ) : (
            <OvelhaList
              ovelhas={ovelhasFiltradas}
              temFiltroAtivo={temFiltroAtivo}
              onLimparFiltros={handleLimparFiltros}
            />
          )}
        </section>
      </main>
    </div>
  );
}
