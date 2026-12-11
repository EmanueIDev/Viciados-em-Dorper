import { Vacina } from "./vacina";

export type Ovelha = {
  id?: string;
  usuarioId?: string;
  brinco: string;
  nome: string;
  raca: string;
  status: boolean;
  peso: number;
  producao: number;
  idade: number;
  vacinas: Vacina[];
};

export type CadastroOvelhaInput = Omit<Ovelha, "vacinas" | "id" | "usuarioId"> & {
  vacinas?: Vacina[];
};
