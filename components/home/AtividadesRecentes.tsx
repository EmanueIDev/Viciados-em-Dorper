import Link from "next/link";
import { Atividade } from "@/entities/atividade";
import { Card } from "@/components/ui/Card";
import { AtividadeItem } from "@/components/home/AtividadeItem";

type AtividadesRecentesProps = {
  atividades: Atividade[];
  hrefVerTodas?: string;
};

export function AtividadesRecentes({
  atividades,
  hrefVerTodas = "/ovelhas",
}: AtividadesRecentesProps) {
  return (
    <Card className="border border-dorper-cream/10 p-6">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold text-dorper-cream">
          Últimas Atividades do Rebanho
        </h2>
        <Link
          href={hrefVerTodas}
          className="cursor-pointer text-sm font-semibold text-dorper-green hover:underline"
        >
          Ver rebanho completo →
        </Link>
      </div>

      <div className="space-y-4">
        {atividades.map((atividade, idx) => (
          <AtividadeItem key={`${atividade.titulo}-${idx}`} atividade={atividade} />
        ))}
      </div>
    </Card>
  );
}
