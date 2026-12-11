"use client";

import { useMemo } from "react";
import Link from "next/link";
import {
  faArrowsRotate,
  faFilter,
  faMagnifyingGlass,
  faPlus,
} from "@fortawesome/free-solid-svg-icons";
import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/Button";
import { AcaoRapidaButton } from "@/components/home/AcaoRapidaButton";
import { AtividadesRecentes } from "@/components/home/AtividadesRecentes";
import { EstatisticaCard } from "@/components/home/EstatisticaCard";
import { useOvelhas } from "@/contexts/OvelhasContext";
import { useAuth } from "@/contexts/AuthContext";
import { Atividade } from "@/entities/atividade";
import { Estatistica } from "@/entities/estatistica";

export default function HomePage() {
  const { ovelhas } = useOvelhas();
  const { logout } = useAuth();

  // Cálculos dinâmicos baseados nas ovelhas reais salvas
  const totalOvinos = ovelhas.length;
  const ovelhasAtivas = ovelhas.filter((o) => o.status).length;
  const ovelhasInativas = totalOvinos - ovelhasAtivas;
  const producaoTotal = ovelhas.reduce((acc, o) => acc + (o.producao || 0), 0);
  const pesoTotal = ovelhas.reduce((acc, o) => acc + (o.peso || 0), 0);
  const pesoMedio =
    totalOvinos > 0 ? (pesoTotal / totalOvinos).toFixed(1) : "0.0";

  const estatisticas: Estatistica[] = [
    {
      titulo: "Rebanho de Ovinos",
      valor: `${totalOvinos}`,
      descricao: `${totalOvinos === 1 ? "animal registrado" : "animais registrados"}`,
    },
    {
      titulo: "Ovelhas Ativas",
      valor: `${ovelhasAtivas}`,
      descricao: `${totalOvinos > 0 ? Math.round((ovelhasAtivas / totalOvinos) * 100) : 0}% no painel produtivo`,
    },
    {
      titulo: "Produção de Leite (Mês)",
      valor: `${producaoTotal.toFixed(0)} L`,
      descricao: "volume total mensal estimado",
    },
    {
      titulo: "Peso Médio Corporal",
      valor: `${pesoMedio} kg`,
      descricao: `média geral (${pesoTotal.toFixed(0)} kg no total)`,
    },
  ];

  // Gera as atividades recentes diretamente a partir dos dados reais das ovelhas
  const atividades: Atividade[] = useMemo(() => {
    if (ovelhas.length === 0) {
      return [
        {
          tipo: "lembrete",
          titulo: "Nenhum animal cadastrado",
          detalhe: "Cadastre sua primeira ovelha para acompanhar as atividades.",
        },
      ];
    }

    const lista: Atividade[] = [];

    // Ovelhas com vacinas registradas
    ovelhas
      .filter((o) => o.vacinas && o.vacinas.length > 0)
      .forEach((o) => {
        o.vacinas.forEach((v) => {
          lista.push({
            tipo: "lembrete",
            titulo: `Vacinação: ${v.nome}`,
            detalhe: `${o.nome} (${o.brinco}) · Raça ${o.raca}`,
          });
        });
      });

    // Ovelhas cadastradas recentemente (últimas da lista)
    [...ovelhas].reverse().slice(0, 4).forEach((o) => {
      lista.push({
        tipo: "nascimento",
        titulo: `Registro de animal: ${o.nome}`,
        detalhe: `Brinco ${o.brinco} · Raça ${o.raca} · ${o.peso} kg`,
      });
    });

    // Animal com status inativo
    const inativa = ovelhas.find((o) => !o.status);
    if (inativa) {
      lista.push({
        tipo: "atualizacao",
        titulo: `Atenção: Animal inativo no rebanho`,
        detalhe: `${inativa.nome} (${inativa.brinco}) · Raça ${inativa.raca}`,
      });
    }

    return lista.slice(0, 5);
  }, [ovelhas]);

  return (
    <div className="min-h-screen bg-dorper-cream transition-colors dark:bg-zinc-950">
      <Header titulo="GET OVI — Gestão de Rebanhos" />

      <main className="mx-auto max-w-7xl px-4 py-8">
        {/* Banner com atalho de conexão direta para /ovelhas */}
        <div className="mb-6 flex flex-col gap-3 rounded-xl border border-dorper-green/30 bg-dorper-black p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm">
            <span className="font-bold text-dorper-cream">
              Painel Atualizado:
            </span>{" "}
            <span className="text-dorper-cream/80">
              Você possui <strong>{totalOvinos} ovelhas</strong> cadastradas no sistema ({ovelhasAtivas} ativas e {ovelhasInativas} inativas).
            </span>
          </div>

          <Link
            href="/ovelhas"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-dorper-green px-4 py-2 text-xs font-bold text-dorper-cream transition-opacity hover:opacity-90"
          >
            Acessar Gestão de Ovelhas →
          </Link>
        </div>

        {/* Estatísticas Conectadas Diretamente ao Rebanho */}
        <section className="mb-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-dorper-black dark:text-dorper-cream">
              Métricas do Rebanho
            </h2>
            <Link
              href="/ovelhas"
              className="text-xs font-bold text-dorper-green hover:underline"
            >
              Ver relatório detalhado →
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {estatisticas.map((estatistica) => (
              <EstatisticaCard
                key={estatistica.titulo}
                estatistica={estatistica}
                href="/ovelhas"
              />
            ))}
          </div>
        </section>

        {/* Ações Rápidas Conectadas */}
        <section className="mb-8">
          <h2 className="mb-4 text-2xl font-bold text-dorper-black dark:text-dorper-cream">
            Ações Rápidas
          </h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <AcaoRapidaButton
              icone={faPlus}
              rotulo="Novo Animal"
              href="/ovelhas/cadastro"
            />
            <AcaoRapidaButton
              icone={faMagnifyingGlass}
              rotulo="Buscar no Rebanho"
              href="/ovelhas"
            />
            <AcaoRapidaButton
              icone={faArrowsRotate}
              rotulo="Gerenciar Painel"
              href="/ovelhas"
            />
            <AcaoRapidaButton
              icone={faFilter}
              rotulo="Filtrar por Raça"
              href="/ovelhas"
            />
          </div>
        </section>

        {/* Atividades Recentes baseadas no rebanho real */}
        <AtividadesRecentes atividades={atividades} hrefVerTodas="/ovelhas" />

        <div className="mt-8 text-center">
          <Button variant="danger" onClick={logout}>
            Sair do Sistema
          </Button>
        </div>
      </main>
    </div>
  );
}
