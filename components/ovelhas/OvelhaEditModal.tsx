"use client";

import { ChangeEvent, FormEvent, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCalendar,
  faCircleCheck,
  faCircleExclamation,
  faFillDrip,
  faFloppyDisk,
  faPen,
  faTag,
  faWeightHanging,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { Ovelha } from "@/entities/ovelha";
import { useOvelhas } from "@/contexts/OvelhasContext";
import { Button } from "@/components/ui/Button";

const RACAS_COMUNS = [
  "Dorper",
  "White Dorper",
  "Santa Inês",
  "Lacaune",
  "East Friesian",
  "Bergamácia",
  "Black Belly",
  "Texel",
  "Suffolk",
  "Morada Nova",
];

type OvelhaEditModalProps = {
  ovelha: Ovelha;
  onClose: () => void;
};

export function OvelhaEditModal({ ovelha, onClose }: OvelhaEditModalProps) {
  const { atualizarDadosOvelha } = useOvelhas();

  const [formData, setFormData] = useState({
    nome: ovelha.nome,
    raca: ovelha.raca,
    idade: String(ovelha.idade),
    peso: String(ovelha.peso),
    producao: String(ovelha.producao),
    status: ovelha.status,
  });

  const [salvando, setSalvando] = useState(false);
  const [mensagemSucesso, setMensagemSucesso] = useState("");
  const [mensagemErro, setMensagemErro] = useState("");

  function handleChange(
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    setMensagemErro("");
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    const nome = formData.nome.trim();
    if (!nome) {
      setMensagemErro("Informe o nome da ovelha.");
      return;
    }

    const idadeNum = Number(formData.idade);
    const pesoNum = Number(formData.peso);
    const producaoNum = Number(formData.producao);

    if (isNaN(idadeNum) || idadeNum < 0) {
      setMensagemErro("A idade deve ser um número válido (maior ou igual a 0).");
      return;
    }

    if (isNaN(pesoNum) || pesoNum <= 0) {
      setMensagemErro("O peso deve ser um número válido maior que 0.");
      return;
    }

    if (isNaN(producaoNum) || producaoNum < 0) {
      setMensagemErro("A produção deve ser um número válido (maior ou igual a 0).");
      return;
    }

    setSalvando(true);
    setMensagemErro("");

    try {
      await atualizarDadosOvelha(ovelha.brinco, {
        nome,
        raca: formData.raca,
        idade: idadeNum,
        peso: pesoNum,
        producao: producaoNum,
        status: formData.status,
      });

      setMensagemSucesso("Dados atualizados com sucesso no banco de dados!");
      setTimeout(() => {
        onClose();
      }, 700);
    } catch (error) {
      setMensagemErro(
        error instanceof Error ? error.message : "Erro ao atualizar os dados."
      );
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-lg rounded-2xl border border-dorper-cream/20 bg-dorper-black p-6 shadow-2xl">
        {/* Cabeçalho do Modal */}
        <div className="flex items-center justify-between border-b border-dorper-cream/10 pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-dorper-green">
              <FontAwesomeIcon icon={faPen} />
              Editar Informações
            </span>
            <h2 className="text-xl font-bold text-dorper-cream">
              {ovelha.nome}{" "}
              <span className="font-mono text-sm text-dorper-cream/60">
                ({ovelha.brinco})
              </span>
            </h2>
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

        {/* Mensagens de Sucesso ou Erro */}
        {mensagemSucesso && (
          <div className="mt-4 flex items-center gap-2 rounded-lg bg-green-500/20 p-3 text-sm text-green-300 border border-green-500/40">
            <FontAwesomeIcon icon={faCircleCheck} />
            <span>{mensagemSucesso}</span>
          </div>
        )}

        {mensagemErro && (
          <div className="mt-4 flex items-center gap-2 rounded-lg bg-red-500/20 p-3 text-sm text-red-300 border border-red-500/40">
            <FontAwesomeIcon icon={faCircleExclamation} />
            <span>{mensagemErro}</span>
          </div>
        )}

        {/* Formulário de Edição */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* Brinco (apenas leitura / informativo) */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-dorper-cream/70">
              Brinco de Identificação (fixo)
            </label>
            <div className="flex items-center gap-2 rounded-lg border border-dorper-cream/10 bg-zinc-900/60 px-3.5 py-2.5 font-mono text-sm text-dorper-green">
              <FontAwesomeIcon icon={faTag} className="text-xs" />
              <span>{ovelha.brinco}</span>
            </div>
          </div>

          {/* Nome */}
          <div>
            <label
              htmlFor="nome"
              className="mb-1 block text-xs font-semibold text-dorper-cream/80"
            >
              Nome do Animal
            </label>
            <input
              type="text"
              id="nome"
              name="nome"
              value={formData.nome}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-dorper-cream/20 bg-zinc-900 px-3.5 py-2.5 text-sm text-dorper-cream placeholder-dorper-cream/40 focus:border-dorper-green focus:outline-none focus:ring-1 focus:ring-dorper-green"
            />
          </div>

          {/* Raça */}
          <div>
            <label
              htmlFor="raca"
              className="mb-1 block text-xs font-semibold text-dorper-cream/80"
            >
              Raça
            </label>
            <select
              id="raca"
              name="raca"
              value={formData.raca}
              onChange={handleChange}
              className="w-full rounded-lg border border-dorper-cream/20 bg-zinc-900 px-3.5 py-2.5 text-sm text-dorper-cream focus:border-dorper-green focus:outline-none focus:ring-1 focus:ring-dorper-green"
            >
              {RACAS_COMUNS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          {/* Grid de Métricas: Idade, Peso, Produção */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="idade"
                className="mb-1 block text-xs font-semibold text-dorper-cream/80"
              >
                Idade (anos)
              </label>
              <input
                type="number"
                id="idade"
                name="idade"
                min="0"
                value={formData.idade}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-dorper-cream/20 bg-zinc-900 px-3 py-2 text-sm text-dorper-cream focus:border-dorper-green focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="peso"
                className="mb-1 block text-xs font-semibold text-dorper-cream/80"
              >
                Peso (kg)
              </label>
              <input
                type="number"
                id="peso"
                name="peso"
                min="1"
                step="0.1"
                value={formData.peso}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-dorper-cream/20 bg-zinc-900 px-3 py-2 text-sm text-dorper-cream focus:border-dorper-green focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="producao"
                className="mb-1 block text-xs font-semibold text-dorper-cream/80"
              >
                Leite (L/mês)
              </label>
              <input
                type="number"
                id="producao"
                name="producao"
                min="0"
                step="0.1"
                value={formData.producao}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-dorper-cream/20 bg-zinc-900 px-3 py-2 text-sm text-dorper-cream focus:border-dorper-green focus:outline-none"
              />
            </div>
          </div>

          {/* Status Ativo/Inativo */}
          <div className="rounded-lg border border-dorper-cream/15 bg-zinc-900/60 p-3">
            <label
              htmlFor="status"
              className="flex cursor-pointer items-center justify-between"
            >
              <div>
                <span className="block text-sm font-semibold text-dorper-cream">
                  Status no Painel
                </span>
                <span className="text-xs text-dorper-cream/60">
                  {formData.status
                    ? "Animal ativo e produtivo"
                    : "Animal inativo no rebanho"}
                </span>
              </div>
              <input
                type="checkbox"
                id="status"
                name="status"
                checked={formData.status}
                onChange={handleChange}
                className="h-5 w-5 rounded border-dorper-cream/30 bg-zinc-800 text-dorper-green focus:ring-dorper-green"
              />
            </label>
          </div>

          {/* Botões de Ação */}
          <div className="mt-6 flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={salvando}
              className="rounded-lg border border-dorper-cream/20 px-4 py-2.5 text-sm font-semibold text-dorper-cream transition-colors hover:bg-white/10"
            >
              Cancelar
            </button>

            <Button type="submit" disabled={salvando}>
              <FontAwesomeIcon icon={faFloppyDisk} />
              {salvando ? "Salvando..." : "Salvar Alterações"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
