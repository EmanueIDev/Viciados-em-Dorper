"use client";

import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowLeft,
  faList,
  faShieldHalved,
  faSquarePlus,
} from "@fortawesome/free-solid-svg-icons";
import { Header } from "@/components/layout/Header";
import { Card } from "@/components/ui/Card";
import { OvelhaCadastroForm } from "@/components/ovelhas/OvelhaCadastroForm";
import { useOvelhas } from "@/contexts/OvelhasContext";

export default function CadastroOvelhaPage() {
  const { ovelhas } = useOvelhas();
  const ultimasCadastradas = [...ovelhas].reverse().slice(0, 3);

  return (
    <div className="min-h-screen bg-dorper-cream transition-colors dark:bg-zinc-950">
      <Header titulo="GET OVI — Gestão de Rebanhos" />

      <main className="mx-auto max-w-7xl px-4 py-8">
        {/* Barra superior de navegação */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/ovelhas"
              className="inline-flex items-center gap-2 rounded-lg bg-dorper-black px-4 py-2 text-sm font-semibold text-dorper-cream shadow transition-all hover:bg-zinc-800"
            >
              <FontAwesomeIcon icon={faArrowLeft} className="text-dorper-green" />
              Voltar para o Rebanho
            </Link>

            <Link
              href="/home"
              className="text-sm font-medium text-dorper-black/70 hover:text-dorper-black hover:underline dark:text-dorper-cream/70 dark:hover:text-dorper-cream"
            >
              Início
            </Link>
            <span className="text-dorper-black/40 dark:text-dorper-cream/40">/</span>
            <Link
              href="/ovelhas"
              className="text-sm font-medium text-dorper-black/70 hover:text-dorper-black hover:underline dark:text-dorper-cream/70 dark:hover:text-dorper-cream"
            >
              Ovelhas
            </Link>
            <span className="text-dorper-black/40 dark:text-dorper-cream/40">/</span>
            <span className="text-sm font-semibold text-dorper-black dark:text-dorper-cream">
              Novo Cadastro
            </span>
          </div>

          <Link
            href="/ovelhas"
            className="inline-flex items-center gap-2 rounded-lg border-2 border-dorper-black/20 px-4 py-2 text-sm font-semibold text-dorper-black hover:bg-dorper-black/5 dark:border-dorper-cream/20 dark:text-dorper-cream dark:hover:bg-white/10"
          >
            <FontAwesomeIcon icon={faList} />
            Ver Todas ({ovelhas.length})
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Formulário Principal */}
          <div className="lg:col-span-2">
            <Card className="border border-dorper-cream/10 p-6 md:p-8">
              <div className="mb-6 border-b border-dorper-cream/10 pb-4">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-dorper-green">
                  <FontAwesomeIcon icon={faSquarePlus} />
                  Entrada de Rebanho
                </span>
                <h1 className="mt-1 text-2xl font-bold text-dorper-cream md:text-3xl">
                  Cadastrar Nova Ovelha
                </h1>
                <p className="mt-1 text-sm text-dorper-cream/70">
                  Preencha as informações do animal para registro genealógico, controle
                  produtivo e acompanhamento sanitário.
                </p>
              </div>

              <OvelhaCadastroForm />
            </Card>
          </div>

          {/* Coluna Lateral de Apoio */}
          <div className="space-y-6">
            {/* Dicas e boas práticas */}
            <Card className="border border-dorper-cream/10 p-6">
              <h3 className="flex items-center gap-2 text-base font-bold text-dorper-cream">
                <FontAwesomeIcon
                  icon={faShieldHalved}
                  className="text-dorper-green"
                />
                Dicas de Registro
              </h3>
              <ul className="mt-3 space-y-2.5 text-xs text-dorper-cream/80">
                <li className="flex items-start gap-2">
                  <span className="text-dorper-green font-bold">•</span>
                  <span>
                    <strong>Brinco:</strong> Utilize um código padronizado (ex.: DOR-001) para facilitar a leitura no campo.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-dorper-green font-bold">•</span>
                  <span>
                    <strong>Raça Dorper:</strong> Ovinos de alta rusticidade, excelente ganho de peso e carne nobre.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-dorper-green font-bold">•</span>
                  <span>
                    <strong>Produção:</strong> Para fêmeas leiteiras informe a média mensal em litros; para ovinos de corte pode preencher 0.
                  </span>
                </li>
              </ul>
            </Card>

            {/* Animais cadastrados recentemente */}
            <Card className="border border-dorper-cream/10 p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-dorper-cream">
                  Últimos Cadastrados
                </h3>
                <span className="rounded bg-dorper-cream/10 px-2 py-0.5 text-xs font-bold text-dorper-green">
                  {ovelhas.length} total
                </span>
              </div>

              {ultimasCadastradas.length === 0 ? (
                <p className="mt-3 text-xs text-dorper-cream/60">
                  Nenhuma ovelha cadastrada ainda.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {ultimasCadastradas.map((item) => (
                    <div
                      key={item.id ?? item.brinco}
                      className="flex items-center justify-between rounded-lg bg-zinc-900/80 p-3 text-xs"
                    >
                      <div>
                        <strong className="block text-sm text-dorper-cream">
                          {item.nome}
                        </strong>
                        <span className="text-dorper-cream/60">
                          {item.raca} · {item.peso} kg
                        </span>
                      </div>
                      <span className="font-mono font-bold text-dorper-green">
                        {item.brinco}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
