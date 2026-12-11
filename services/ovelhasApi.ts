import { Ovelha } from "@/entities/ovelha";
import { Vacina } from "@/entities/vacina";

const JSON_SERVER_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";
const JSON_SERVER_URL = `${JSON_SERVER_BASE}/ovelhas`;
const INTERNAL_API_URL = "/api/ovelhas";

type OvelhaApiRaw = {
  id?: string | number;
  usuarioId?: string;
  brinco?: string;
  nome?: string;
  raca?: string;
  idade?: number | string;
  peso?: number | string;
  producao?: number | string;
  status?: boolean | string;
  vacinas?: Vacina[];
};

function normalizarOvelha(raw: OvelhaApiRaw): Ovelha {
  const id = raw.id !== undefined ? String(raw.id) : undefined;
  const usuarioId = raw.usuarioId ? String(raw.usuarioId).trim() : undefined;
  const brinco = (raw.brinco ?? raw.id ?? "").toString().trim().toUpperCase();
  const nome = (raw.nome ?? "").trim();
  const raca = (raw.raca ?? "Dorper").trim();
  const idade = Number(raw.idade ?? 0);
  const peso = Number(raw.peso ?? 0);
  const producao = Number(raw.producao ?? 0);
  const status =
    typeof raw.status === "string"
      ? raw.status.toLowerCase() === "true"
      : Boolean(raw.status ?? true);
  const vacinas = Array.isArray(raw.vacinas) ? raw.vacinas : [];

  return {
    id,
    usuarioId,
    brinco,
    nome,
    raca,
    idade,
    peso,
    producao,
    status,
    vacinas,
  };
}

async function obterResposta<T>(response: Response): Promise<T> {
  if (!response.ok) {
    throw new Error(`A API respondeu com o status ${response.status}.`);
  }

  return response.json() as Promise<T>;
}

/**
 * Tenta realizar a requisição no json-server (porta 3001).
 * Caso não esteja acessível, utiliza como fallback gracioso a rota interna /api/ovelhas do Next.js
 * que persiste diretamente no mesmo db.json.
 */
async function fetchComFallback(
  pathSufixo: string,
  init?: RequestInit
): Promise<Response> {
  try {
    const res = await fetch(`${JSON_SERVER_URL}${pathSufixo}`, init);
    return res;
  } catch {
    return await fetch(`${INTERNAL_API_URL}${pathSufixo}`, init);
  }
}

async function resolverIdPorBrinco(
  brinco: string,
  usuarioId: string
): Promise<string | undefined> {
  try {
    const query = `?brinco=${encodeURIComponent(brinco)}&usuarioId=${encodeURIComponent(usuarioId)}`;
    const buscaRes = await fetchComFallback(query);
    if (!buscaRes.ok) return undefined;

    const itens: OvelhaApiRaw[] = await buscaRes.json();
    if (!Array.isArray(itens)) return undefined;

    const correspondente = itens.find(
      (item) =>
        item.usuarioId === usuarioId &&
        (item.brinco ?? "").trim().toUpperCase() === brinco.trim().toUpperCase() &&
        item.id !== undefined
    );

    return correspondente?.id !== undefined ? String(correspondente.id) : undefined;
  } catch {
    return undefined;
  }
}

async function patchOvelhaPorIdentificador(
  brinco: string,
  body: Record<string, unknown>,
  usuarioId: string,
  idConhecido?: string
): Promise<Ovelha> {
  const queryUsuario = `?usuarioId=${encodeURIComponent(usuarioId)}`;
  const identificador = idConhecido || brinco;

  let response = await fetchComFallback(
    `/${encodeURIComponent(identificador)}${queryUsuario}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    }
  );

  if (response.status === 404) {
    const idResolvido = await resolverIdPorBrinco(brinco, usuarioId);
    if (idResolvido) {
      response = await fetchComFallback(
        `/${encodeURIComponent(idResolvido)}${queryUsuario}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(body),
        }
      );
    }
  }

  const atualizada = await obterResposta<OvelhaApiRaw>(response);
  return normalizarOvelha(atualizada);
}

export async function buscarOvelhas(
  usuarioId: string,
  signal?: AbortSignal
): Promise<Ovelha[]> {
  if (!usuarioId) return [];

  const response = await fetchComFallback(
    `?usuarioId=${encodeURIComponent(usuarioId)}`,
    { signal }
  );
  const dados = await obterResposta<OvelhaApiRaw[]>(response);
  return dados
    .map(normalizarOvelha)
    .filter((ovelha) => ovelha.usuarioId === usuarioId);
}

export async function criarOvelha(
  ovelha: Ovelha,
  usuarioId: string
): Promise<Ovelha> {
  const payload = {
    usuarioId,
    brinco: ovelha.brinco,
    nome: ovelha.nome,
    raca: ovelha.raca,
    idade: ovelha.idade,
    peso: ovelha.peso,
    producao: ovelha.producao,
    status: ovelha.status,
    vacinas: ovelha.vacinas ?? [],
  };

  const response = await fetchComFallback("", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const criada = await obterResposta<OvelhaApiRaw>(response);
  return normalizarOvelha(criada);
}

export async function atualizarVacinas(
  brinco: string,
  vacinas: Vacina[],
  usuarioId: string,
  idConhecido?: string
): Promise<Ovelha> {
  return patchOvelhaPorIdentificador(brinco, { vacinas }, usuarioId, idConhecido);
}

export async function atualizarOvelha(
  brinco: string,
  dados: Partial<Ovelha>,
  usuarioId: string,
  idConhecido?: string
): Promise<Ovelha> {
  const dadosSeguro: Record<string, unknown> = { ...dados };
  delete dadosSeguro.usuarioId;
  delete dadosSeguro.id;
  return patchOvelhaPorIdentificador(brinco, dadosSeguro, usuarioId, idConhecido);
}

export async function excluirOvelha(
  brinco: string,
  usuarioId: string,
  idConhecido?: string
): Promise<void> {
  const queryUsuario = `?usuarioId=${encodeURIComponent(usuarioId)}`;
  const identificador = idConhecido || brinco;

  let response = await fetchComFallback(
    `/${encodeURIComponent(identificador)}${queryUsuario}`,
    {
      method: "DELETE",
    }
  );

  if (response.status === 404) {
    const idResolvido = await resolverIdPorBrinco(brinco, usuarioId);
    if (idResolvido) {
      response = await fetchComFallback(
        `/${encodeURIComponent(idResolvido)}${queryUsuario}`,
        {
          method: "DELETE",
        }
      );
    }
  }

  if (!response.ok && response.status !== 404) {
    throw new Error(`A API respondeu com status ${response.status} ao remover ovelha.`);
  }
}
