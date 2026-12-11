import Link from "next/link";
import { Estatistica } from "@/entities/estatistica";
import { Card } from "@/components/ui/Card";

type EstatisticaCardProps = {
  estatistica: Estatistica;
  href?: string;
};

export function EstatisticaCard({ estatistica, href }: EstatisticaCardProps) {
  const cardContent = (
    <Card className="p-6 transition-all hover:scale-[1.02] hover:border-dorper-green/50 border border-dorper-cream/10">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-dorper-cream">
          {estatistica.titulo}
        </h3>
        {href && (
          <span className="text-xs font-semibold text-dorper-green">
            Ver detalhes →
          </span>
        )}
      </div>
      <p className="my-2 text-4xl font-bold text-dorper-green">
        {estatistica.valor}
      </p>
      <p className="text-sm text-dorper-cream/70">{estatistica.descricao}</p>
    </Card>
  );

  if (href) {
    return (
      <Link href={href} className="block cursor-pointer">
        {cardContent}
      </Link>
    );
  }

  return cardContent;
}
