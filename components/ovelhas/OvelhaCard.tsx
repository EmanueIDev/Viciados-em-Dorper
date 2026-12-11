"use client";

import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCalendar,
  faFillDrip,
  faPen,
  faSyringe,
  faTag,
  faTrash,
  faWeightHanging,
} from "@fortawesome/free-solid-svg-icons";
import { Ovelha } from "@/entities/ovelha";
import { Card } from "@/components/ui/Card";
import { useOvelhas } from "@/contexts/OvelhasContext";
import { OvelhaEditModal } from "@/components/ovelhas/OvelhaEditModal";
import { OvelhaVacinasModal } from "@/components/ovelhas/OvelhaVacinasModal";

type OvelhaCardProps = {
  ovelha: Ovelha;
  permitirExcluir?: boolean;
};

export function OvelhaCard({ ovelha, permitirExcluir = true }: OvelhaCardProps) {
  const { removerOvelha } = useOvelhas();
  const [modalEditarAberto, setModalEditarAberto] = useState(false);
  const [modalVacinasAberto, setModalVacinasAberto] = useState(false);

  async function handleExcluir() {
    const confirmou = window.confirm(
      `Deseja realmente remover a ovelha ${ovelha.nome} (${ovelha.brinco})?`
    );
    if (confirmou) {
      await removerOvelha(ovelha.brinco);
    }
  }

  const qtdDoses = ovelha.vacinas?.length ?? 0;

  return (
    <>
      <Card className="flex flex-col justify-between border border-dorper-cream/10 p-5 transition-all hover:border-dorper-green/40 hover:shadow-xl">
        <div>
          <div className="flex items-start justify-between gap-3 border-b border-dorper-cream/10 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded bg-dorper-cream/10 px-2.5 py-0.5 font-mono text-xs font-bold text-dorper-green">
                  <FontAwesomeIcon icon={faTag} className="text-[10px]" />
                  {ovelha.brinco}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-semibold ${
                    ovelha.status
                      ? "bg-green-500/15 text-green-400"
                      : "bg-red-500/15 text-red-400"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      ovelha.status ? "bg-green-400" : "bg-red-400"
                    }`}
                  />
                  {ovelha.status ? "Ativa" : "Inativa"}
                </span>
              </div>
              <h3 className="mt-2 text-xl font-bold text-dorper-cream">
                {ovelha.nome}
              </h3>
              <p className="text-sm text-dorper-cream/70">
                Raça: <strong className="text-dorper-cream">{ovelha.raca}</strong>
              </p>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setModalEditarAberto(true)}
                title="Editar dados da ovelha"
                className="cursor-pointer rounded-lg p-2 text-dorper-cream/70 transition-colors hover:bg-dorper-green/20 hover:text-dorper-green"
              >
                <FontAwesomeIcon icon={faPen} />
              </button>

              {permitirExcluir && (
                <button
                  type="button"
                  onClick={handleExcluir}
                  title="Excluir ovelha"
                  className="cursor-pointer rounded-lg p-2 text-dorper-cream/50 transition-colors hover:bg-dorper-red/20 hover:text-dorper-red"
                >
                  <FontAwesomeIcon icon={faTrash} />
                </button>
              )}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-lg bg-zinc-900/70 p-2.5">
              <span className="flex items-center gap-1.5 text-xs text-dorper-cream/60">
                <FontAwesomeIcon icon={faCalendar} className="text-dorper-green" />
                Idade
              </span>
              <strong className="mt-1 block text-base text-dorper-cream">
                {ovelha.idade} {ovelha.idade === 1 ? "ano" : "anos"}
              </strong>
            </div>

            <div className="rounded-lg bg-zinc-900/70 p-2.5">
              <span className="flex items-center gap-1.5 text-xs text-dorper-cream/60">
                <FontAwesomeIcon
                  icon={faWeightHanging}
                  className="text-dorper-green"
                />
                Peso
              </span>
              <strong className="mt-1 block text-base text-dorper-cream">
                {ovelha.peso} kg
              </strong>
            </div>

            <div className="rounded-lg bg-zinc-900/70 p-2.5">
              <span className="flex items-center gap-1.5 text-xs text-dorper-cream/60">
                <FontAwesomeIcon icon={faFillDrip} className="text-dorper-green" />
                Produção mensal
              </span>
              <strong className="mt-1 block text-base text-dorper-cream">
                {ovelha.producao} L
              </strong>
            </div>

            <button
              type="button"
              onClick={() => setModalVacinasAberto(true)}
              title="Clique para gerenciar as vacinas desta ovelha"
              className="group flex cursor-pointer flex-col justify-between rounded-lg bg-zinc-900/70 p-2.5 text-left transition-all hover:bg-zinc-800 hover:ring-1 hover:ring-dorper-green/50"
            >
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs text-dorper-cream/60 group-hover:text-dorper-green">
                  <FontAwesomeIcon icon={faSyringe} className="text-dorper-green" />
                  Vacinas
                </span>
                <span className="text-[10px] font-bold uppercase text-dorper-green/80 group-hover:underline">
                  Gerenciar
                </span>
              </div>
              <strong className="mt-1 block text-base text-dorper-cream">
                {qtdDoses} {qtdDoses === 1 ? "dose" : "doses"}
              </strong>
            </button>
          </div>
        </div>

        {/* Barra de Ações Rápidas do Card */}
        <div className="mt-4 flex items-center gap-2 border-t border-dorper-cream/10 pt-3">
          <button
            type="button"
            onClick={() => setModalVacinasAberto(true)}
            className="flex-1 cursor-pointer inline-flex items-center justify-center gap-1.5 rounded-lg border border-dorper-cream/20 bg-zinc-900/90 py-1.5 text-xs font-semibold text-dorper-cream transition-colors hover:bg-dorper-green hover:border-dorper-green hover:text-dorper-cream"
          >
            <FontAwesomeIcon icon={faSyringe} className="text-xs text-dorper-green hover:text-dorper-cream" />
            Vacinas ({qtdDoses})
          </button>

          <button
            type="button"
            onClick={() => setModalEditarAberto(true)}
            className="cursor-pointer inline-flex items-center justify-center gap-1.5 rounded-lg border border-dorper-cream/20 bg-zinc-900/90 px-3 py-1.5 text-xs font-semibold text-dorper-cream transition-colors hover:bg-white/10"
          >
            <FontAwesomeIcon icon={faPen} className="text-xs text-dorper-green" />
            Editar
          </button>
        </div>
      </Card>

      {/* Modais */}
      {modalEditarAberto && (
        <OvelhaEditModal
          ovelha={ovelha}
          onClose={() => setModalEditarAberto(false)}
        />
      )}

      {modalVacinasAberto && (
        <OvelhaVacinasModal
          ovelha={ovelha}
          onClose={() => setModalVacinasAberto(false)}
        />
      )}
    </>
  );
}
