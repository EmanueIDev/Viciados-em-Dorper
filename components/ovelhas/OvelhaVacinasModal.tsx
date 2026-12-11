"use client";

import { FormEvent, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCalendar,
  faCircleCheck,
  faCircleExclamation,
  faPlus,
  faSyringe,
  faTrash,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { Ovelha } from "@/entities/ovelha";
import { useOvelhas } from "@/contexts/OvelhasContext";
import { Button } from "@/components/ui/Button";

const SUGESTOES_VACINAS = [
  "Vacina para raiva",
  "Vacina para verme",
  "Vacina contra clostridiose",
  "Vacina contra ectima contagioso",
  "Vacina contra leptospirose",
  "Vacina contra carbúnculo sintomático",
  "Vacina contra pasteurelose",
];

type OvelhaVacinasModalProps = {
  ovelha: Ovelha;
  onClose: () => void;
};

export function OvelhaVacinasModal({
  ovelha,
  onClose,
}: OvelhaVacinasModalProps) {
  const { registrarVacina, removerVacina } = useOvelhas();

  const [nomeVacina, setNomeVacina] = useState("");
  const [dataVacina, setDataVacina] = useState(
    () => new Date().toISOString().split("T")[0]
  );
  const [processando, setProcessando] = useState(false);
  const [mensagemSucesso, setMensagemSucesso] = useState("");
  const [mensagemErro, setMensagemErro] = useState("");

  async function handleAdicionarDose(e: FormEvent) {
    e.preventDefault();

    const nome = nomeVacina.trim();
    if (!nome) {
      setMensagemErro("Especifique o nome ou tipo da vacina.");
      return;
    }

    if (!dataVacina) {
      setMensagemErro("Selecione a data da aplicação da vacina.");
      return;
    }

    setProcessando(true);
    setMensagemErro("");
    setMensagemSucesso("");

    try {
      await registrarVacina(ovelha.brinco, {
        nome,
        data: new Date(dataVacina).toISOString(),
      });

      setNomeVacina("");
      setMensagemSucesso(`Dose de "${nome}" adicionada com sucesso!`);
    } catch (error) {
      setMensagemErro(
        error instanceof Error
          ? error.message
          : "Erro ao registrar a dose no banco de dados."
      );
    } finally {
      setProcessando(false);
    }
  }

  async function handleRemoverDose(index: number, nome: string) {
    const confirmou = window.confirm(
      `Deseja realmente remover esta dose de "${nome}"?`
    );
    if (!confirmou) return;

    setProcessando(true);
    setMensagemErro("");
    setMensagemSucesso("");

    try {
      await removerVacina(ovelha.brinco, index);
      setMensagemSucesso(`Dose de "${nome}" removida do banco de dados.`);
    } catch (error) {
      setMensagemErro(
        error instanceof Error
          ? error.message
          : "Erro ao remover a dose no banco de dados."
      );
    } finally {
      setProcessando(false);
    }
  }

  function formatarData(dataIso: string) {
    try {
      const d = new Date(dataIso);
      if (isNaN(d.getTime())) return dataIso;
      return d.toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
    } catch {
      return dataIso;
    }
  }

  const vacinas = ovelha.vacinas ?? [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-lg rounded-2xl border border-dorper-cream/20 bg-dorper-black p-6 shadow-2xl max-h-[90vh] flex flex-col">
        {/* Cabeçalho */}
        <div className="flex items-start justify-between border-b border-dorper-cream/10 pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-dorper-green">
              <FontAwesomeIcon icon={faSyringe} />
              Controle Sanitário & Vacinação
            </span>
            <h2 className="text-xl font-bold text-dorper-cream">
              {ovelha.nome}{" "}
              <span className="font-mono text-sm text-dorper-green">
                ({ovelha.brinco})
              </span>
            </h2>
            <p className="mt-1 text-xs text-dorper-cream/60">
              Total de doses registradas: <strong>{vacinas.length}</strong>
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-dorper-cream/60 transition-colors hover:bg-white/10 hover:text-dorper-cream"
            title="Fechar"
          >
            <FontAwesomeIcon icon={faXmark} size="lg" />
          </button>
        </div>

        {/* Mensagens */}
        {mensagemSucesso && (
          <div className="mt-3 flex items-center gap-2 rounded-lg bg-green-500/20 p-2.5 text-xs text-green-300 border border-green-500/40">
            <FontAwesomeIcon icon={faCircleCheck} />
            <span>{mensagemSucesso}</span>
          </div>
        )}

        {mensagemErro && (
          <div className="mt-3 flex items-center gap-2 rounded-lg bg-red-500/20 p-2.5 text-xs text-red-300 border border-red-500/40">
            <FontAwesomeIcon icon={faCircleExclamation} />
            <span>{mensagemErro}</span>
          </div>
        )}

        {/* Conteúdo com Scroll */}
        <div className="mt-4 overflow-y-auto pr-1 flex-1 space-y-5">
          {/* Formulário de Adicionar Nova Dose */}
          <div className="rounded-xl border border-dorper-cream/15 bg-zinc-900/80 p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-dorper-cream flex items-center gap-1.5">
              <FontAwesomeIcon icon={faPlus} className="text-dorper-green" />
              Adicionar Nova Dose
            </h3>

            <form onSubmit={handleAdicionarDose} className="mt-3 space-y-3">
              <div>
                <label
                  htmlFor="nomeVacinaInput"
                  className="mb-1 block text-xs font-semibold text-dorper-cream/80"
                >
                  Especificar Vacina
                </label>
                <input
                  id="nomeVacinaInput"
                  list="sugestoesVacinas"
                  type="text"
                  value={nomeVacina}
                  onChange={(e) => setNomeVacina(e.target.value)}
                  placeholder="Ex: Vacina para raiva, Vacina para clostridiose..."
                  required
                  className="w-full rounded-lg border border-dorper-cream/20 bg-zinc-950 px-3.5 py-2 text-sm text-dorper-cream placeholder-dorper-cream/40 focus:border-dorper-green focus:outline-none focus:ring-1 focus:ring-dorper-green"
                />
                <datalist id="sugestoesVacinas">
                  {SUGESTOES_VACINAS.map((item) => (
                    <option key={item} value={item} />
                  ))}
                </datalist>
              </div>

              <div>
                <label
                  htmlFor="dataVacinaInput"
                  className="mb-1 block text-xs font-semibold text-dorper-cream/80"
                >
                  Data da Aplicação
                </label>
                <input
                  id="dataVacinaInput"
                  type="date"
                  value={dataVacina}
                  onChange={(e) => setDataVacina(e.target.value)}
                  required
                  className="w-full rounded-lg border border-dorper-cream/20 bg-zinc-950 px-3.5 py-2 text-sm text-dorper-cream focus:border-dorper-green focus:outline-none focus:ring-1 focus:ring-dorper-green"
                />
              </div>

              <div className="pt-1">
                <Button
                  type="submit"
                  disabled={processando}
                  className="w-full justify-center"
                >
                  <FontAwesomeIcon icon={faSyringe} />
                  {processando ? "Registrando..." : "Registrar Dose no Banco"}
                </Button>
              </div>
            </form>
          </div>

          {/* Lista de Doses Aplicadas */}
          <div>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-dorper-cream/70">
              Histórico de Doses Aplicadas
            </h3>

            {vacinas.length === 0 ? (
              <div className="rounded-lg border border-dashed border-dorper-cream/20 bg-zinc-900/40 p-6 text-center">
                <FontAwesomeIcon
                  icon={faSyringe}
                  className="text-dorper-cream/30"
                  size="2x"
                />
                <p className="mt-2 text-xs text-dorper-cream/60">
                  Nenhuma dose de vacina cadastrada para esta ovelha.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {vacinas.map((dose, idx) => (
                  <div
                    key={`${dose.nome}-${dose.data}-${idx}`}
                    className="flex items-center justify-between gap-3 rounded-lg border border-dorper-cream/10 bg-zinc-900/60 p-3 transition-colors hover:border-dorper-cream/20"
                  >
                    <div className="flex items-start gap-2.5">
                      <div className="mt-0.5 flex h-7 w-7 items-center justify-center rounded-full bg-dorper-green/15 text-dorper-green text-xs font-bold">
                        {idx + 1}
                      </div>
                      <div>
                        <strong className="block text-sm text-dorper-cream">
                          {dose.nome}
                        </strong>
                        <span className="flex items-center gap-1 text-xs text-dorper-cream/60">
                          <FontAwesomeIcon icon={faCalendar} className="text-[10px]" />
                          {formatarData(dose.data)}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemoverDose(idx, dose.nome)}
                      disabled={processando}
                      title="Remover esta dose"
                      className="cursor-pointer rounded-lg p-2 text-dorper-cream/40 transition-colors hover:bg-dorper-red/20 hover:text-dorper-red"
                    >
                      <FontAwesomeIcon icon={faTrash} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Rodapé do Modal */}
        <div className="mt-4 border-t border-dorper-cream/10 pt-4 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-dorper-cream/20 px-4 py-2 text-xs font-semibold text-dorper-cream transition-colors hover:bg-white/10"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
