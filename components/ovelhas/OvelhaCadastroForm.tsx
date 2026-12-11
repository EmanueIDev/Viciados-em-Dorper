"use client";

import { ChangeEvent, FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCalendar,
  faCircleCheck,
  faCircleExclamation,
  faCircleInfo,
  faDna,
  faFillDrip,
  faIdBadge,
  faPen,
  faPlus,
  faRotateRight,
  faWeightHanging,
} from "@fortawesome/free-solid-svg-icons";
import { useOvelhas } from "@/contexts/OvelhasContext";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Ovelha } from "@/entities/ovelha";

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

const formularioInicial = {
  brinco: "",
  nome: "",
  raca: "Dorper",
  idade: "",
  peso: "",
  producao: "",
  status: true,
};

type OvelhaCadastroFormProps = {
  onSuccess?: (ovelha: Ovelha) => void;
  redirecionarAoFinalizar?: boolean;
};

export function OvelhaCadastroForm({
  onSuccess,
  redirecionarAoFinalizar = false,
}: OvelhaCadastroFormProps) {
  const router = useRouter();
  const { ovelhas, adicionarOvelha, modoOffline } = useOvelhas();
  const [formulario, setFormulario] = useState(formularioInicial);
  const [cadastrando, setCadastrando] = useState(false);
  const [mensagemSucesso, setMensagemSucesso] = useState("");
  const [mensagemErro, setMensagemErro] = useState("");

  function handleChange(event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const { name, value, type } = event.target;
    const checked = (event.target as HTMLInputElement).checked;

    setFormulario((formularioAtual) => ({
      ...formularioAtual,
      [name]: type === "checkbox" ? checked : value,
    }));
    setMensagemErro("");
    setMensagemSucesso("");
  }

  function handleReset() {
    setFormulario(formularioInicial);
    setMensagemErro("");
    setMensagemSucesso("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const brinco = formulario.brinco.trim().toUpperCase();
    const nome = formulario.nome.trim();
    const raca = formulario.raca.trim();

    if (!brinco) {
      setMensagemErro("Informe o brinco de identificação da ovelha.");
      return;
    }

    if (!nome) {
      setMensagemErro("Informe o nome da ovelha.");
      return;
    }

    if (!raca) {
      setMensagemErro("Informe a raça da ovelha.");
      return;
    }

    // Validação de unicidade do brinco (como no exemplo original)
    const ovelhaJaExiste = ovelhas.some(
      (item) => item.brinco.trim().toUpperCase() === brinco
    );

    if (ovelhaJaExiste) {
      setMensagemErro(`Já existe uma ovelha cadastrada com o brinco "${brinco}".`);
      return;
    }

    const idadeNum = Number(formulario.idade);
    const pesoNum = Number(formulario.peso);
    const producaoNum = Number(formulario.producao);

    if (isNaN(idadeNum) || idadeNum < 0) {
      setMensagemErro("A idade deve ser um valor numérico válido (maior ou igual a 0).");
      return;
    }

    if (isNaN(pesoNum) || pesoNum <= 0) {
      setMensagemErro("O peso deve ser um valor numérico válido maior que 0.");
      return;
    }

    if (isNaN(producaoNum) || producaoNum < 0) {
      setMensagemErro("A produção deve ser um valor numérico válido (maior ou igual a 0).");
      return;
    }

    setCadastrando(true);
    setMensagemErro("");
    setMensagemSucesso("");

    const novaOvelha: Ovelha = {
      brinco,
      nome,
      raca,
      idade: idadeNum,
      peso: pesoNum,
      producao: producaoNum,
      status: formulario.status,
      vacinas: [],
    };

    try {
      await adicionarOvelha(novaOvelha);

      setFormulario(formularioInicial);
      setMensagemSucesso(`Ovelha "${nome}" (${brinco}) cadastrada com sucesso!`);

      if (onSuccess) {
        onSuccess(novaOvelha);
      }

      if (redirecionarAoFinalizar) {
        setTimeout(() => {
          router.push("/ovelhas");
        }, 1200);
      }
    } catch (error) {
      setMensagemErro(
        error instanceof Error
          ? error.message
          : "Não foi possível cadastrar a ovelha no servidor. Tente novamente."
      );
    } finally {
      setCadastrando(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Alerta de erro */}
      {mensagemErro && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-dorper-red/50 bg-dorper-red/15 p-4 text-sm text-red-200"
        >
          <FontAwesomeIcon
            icon={faCircleExclamation}
            className="mt-0.5 text-base text-dorper-red"
          />
          <div>
            <strong className="block font-semibold">Erro ao cadastrar</strong>
            <span>{mensagemErro}</span>
          </div>
        </div>
      )}

      {/* Alerta de sucesso */}
      {mensagemSucesso && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-green-500/50 bg-green-950/40 p-4 text-sm text-green-200"
        >
          <FontAwesomeIcon
            icon={faCircleCheck}
            className="mt-0.5 text-base text-green-400"
          />
          <div>
            <strong className="block font-semibold">Sucesso</strong>
            <span>{mensagemSucesso}</span>
          </div>
        </div>
      )}

      {/* Aviso de modo offline / backend em preparação */}
      {modoOffline && (
        <div className="flex items-center gap-2 rounded-lg bg-dorper-cream/10 px-4 py-2.5 text-xs text-dorper-cream/80">
          <FontAwesomeIcon icon={faCircleInfo} className="text-amber-400" />
          <span>
            <strong>Modo local ativo:</strong> O backend ainda não foi iniciado na porta 3001. Os dados cadastrados estão sendo salvos localmente e persistidos no navegador.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {/* Brinco */}
        <FormField
          id="brinco"
          label="Brinco (Identificação)"
          icone={faIdBadge}
          value={formulario.brinco}
          onChange={handleChange}
          placeholder="Ex.: DOR-005 ou OV-012"
          helperText="Código identificador único do animal"
          required
        />

        {/* Nome */}
        <FormField
          id="nome"
          label="Nome do Animal"
          icone={faPen}
          value={formulario.nome}
          onChange={handleChange}
          placeholder="Ex.: Princesa, Sultão, Estrela"
          required
        />
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {/* Raça */}
        <div>
          <label
            htmlFor="raca"
            className="mb-2 block text-sm font-semibold text-dorper-cream"
          >
            <FontAwesomeIcon icon={faDna} className="mr-2 text-dorper-green" />
            Raça
            <span className="ml-1 text-dorper-red">*</span>
          </label>
          <input
            list="racas-sugeridas"
            id="raca"
            name="raca"
            value={formulario.raca}
            onChange={handleChange}
            placeholder="Selecione ou digite a raça"
            required
            className="w-full rounded-lg border-2 border-dorper-cream/20 bg-dorper-cream px-4 py-3 text-dorper-black placeholder-zinc-500 transition-all focus:border-dorper-green focus:outline-none focus:ring-2 focus:ring-dorper-green/50"
          />
          <datalist id="racas-sugeridas">
            {RACAS_COMUNS.map((raca) => (
              <option key={raca} value={raca} />
            ))}
          </datalist>
          <span className="mt-1 block text-xs text-dorper-cream/60">
            Padrão principal do rebanho: Dorper
          </span>
        </div>

        {/* Idade */}
        <FormField
          id="idade"
          label="Idade (anos)"
          icone={faCalendar}
          type="number"
          min={0}
          step={1}
          value={formulario.idade}
          onChange={handleChange}
          placeholder="Ex.: 2"
          required
        />
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {/* Peso */}
        <FormField
          id="peso"
          label="Peso (kg)"
          icone={faWeightHanging}
          type="number"
          min={0}
          step={0.1}
          value={formulario.peso}
          onChange={handleChange}
          placeholder="Ex.: 65.5"
          helperText="Peso atual do animal em quilogramas"
          required
        />

        {/* Produção no mês */}
        <FormField
          id="producao"
          label="Produção no Mês (Litros)"
          icone={faFillDrip}
          type="number"
          min={0}
          step={0.1}
          value={formulario.producao}
          onChange={handleChange}
          placeholder="Ex.: 32.5"
          helperText="Volume de leite produzido no último mês (ou 0 se reprodutor/corte)"
          required
        />
      </div>

      {/* Status da ovelha */}
      <div className="rounded-lg border border-dorper-cream/15 bg-zinc-900/60 p-4">
        <label
          htmlFor="status"
          className="flex cursor-pointer items-center justify-between gap-3"
        >
          <div>
            <span className="block text-sm font-semibold text-dorper-cream">
              Status do Animal no Rebanho
            </span>
            <span className="text-xs text-dorper-cream/70">
              Marque se o animal está ativo e presente no painel produtivo.
            </span>
          </div>
          <div className="relative inline-flex items-center">
            <input
              type="checkbox"
              id="status"
              name="status"
              checked={formulario.status}
              onChange={handleChange}
              className="h-5 w-5 cursor-pointer rounded border-dorper-cream/30 text-dorper-green accent-dorper-green focus:ring-dorper-green"
            />
            <span className="ml-2 text-sm font-medium text-dorper-cream">
              {formulario.status ? "Ativa" : "Inativa"}
            </span>
          </div>
        </label>
      </div>

      {/* Botões de Ação */}
      <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:items-center sm:justify-end">
        <Button
          type="button"
          variant="outline"
          onClick={handleReset}
          disabled={cadastrando}
        >
          <FontAwesomeIcon icon={faRotateRight} />
          Limpar Formulário
        </Button>

        <Button type="submit" variant="primary" disabled={cadastrando}>
          <FontAwesomeIcon icon={faPlus} />
          {cadastrando ? "Cadastrando animal..." : "Cadastrar Ovelha"}
        </Button>
      </div>
    </form>
  );
}
