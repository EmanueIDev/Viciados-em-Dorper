"use client";

import { Ovelha } from "@/entities/ovelha";
import { Card } from "@/components/ui/Card";

type OvelhaResumoProps = {
  ovelhas: Ovelha[];
};

export function OvelhaResumo({ ovelhas }: OvelhaResumoProps) {
  const total = ovelhas.length;
  const ativas = ovelhas.filter((o) => o.status).length;
  const producaoTotal = ovelhas.reduce((acc, curr) => acc + (curr.producao || 0), 0);
  const pesoMedio =
    total > 0
      ? (ovelhas.reduce((acc, curr) => acc + (curr.peso || 0), 0) / total).toFixed(1)
      : "0.0";

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Card className="border border-dorper-cream/10 p-5">
        <h3 className="text-sm font-semibold text-dorper-cream/70">
          Total no Rebanho
        </h3>
        <p className="mt-2 text-3xl font-bold text-dorper-green">{total}</p>
        <p className="mt-1 text-xs text-dorper-cream/60">animais cadastrados</p>
      </Card>

      <Card className="border border-dorper-cream/10 p-5">
        <h3 className="text-sm font-semibold text-dorper-cream/70">
          Ovelhas Ativas
        </h3>
        <p className="mt-2 text-3xl font-bold text-dorper-cream">{ativas}</p>
        <p className="mt-1 text-xs text-dorper-cream/60">
          {total > 0 ? `${Math.round((ativas / total) * 100)}% no painel` : "0% no painel"}
        </p>
      </Card>

      <Card className="border border-dorper-cream/10 p-5">
        <h3 className="text-sm font-semibold text-dorper-cream/70">
          Produção do Mês
        </h3>
        <p className="mt-2 text-3xl font-bold text-dorper-green">
          {producaoTotal.toFixed(1)} <span className="text-lg">L</span>
        </p>
        <p className="mt-1 text-xs text-dorper-cream/60">volume total estimado</p>
      </Card>

      <Card className="border border-dorper-cream/10 p-5">
        <h3 className="text-sm font-semibold text-dorper-cream/70">
          Peso Médio
        </h3>
        <p className="mt-2 text-3xl font-bold text-dorper-cream">
          {pesoMedio} <span className="text-lg">kg</span>
        </p>
        <p className="mt-1 text-xs text-dorper-cream/60">média por animal</p>
      </Card>
    </section>
  );
}
