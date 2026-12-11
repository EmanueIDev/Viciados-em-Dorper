import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { IconDefinition } from "@fortawesome/free-solid-svg-icons";

type AcaoRapidaButtonProps = {
  icone: IconDefinition;
  rotulo: string;
  href?: string;
  onClick?: () => void;
};

export function AcaoRapidaButton({
  icone,
  rotulo,
  href,
  onClick,
}: AcaoRapidaButtonProps) {
  const content = (
    <>
      <FontAwesomeIcon icon={icone} size="2x" className="text-dorper-green" />
      <span className="text-dorper-cream text-center font-medium">{rotulo}</span>
    </>
  );

  const className =
    "flex cursor-pointer flex-col items-center justify-center space-y-3 rounded-lg bg-dorper-black p-6 shadow-lg transition-all hover:scale-[1.02] hover:shadow-xl border border-dorper-cream/10 hover:border-dorper-green/50";

  if (href) {
    return (
      <Link href={href} className={className}>
        {content}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} className={className}>
      {content}
    </button>
  );
}
