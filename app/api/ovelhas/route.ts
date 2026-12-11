import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

const DB_PATH = path.join(process.cwd(), "db.json");

type OvelhaDbRecord = {
  id?: string;
  usuarioId?: string;
  brinco?: string;
  nome?: string;
  raca?: string;
  idade?: number | string;
  peso?: number | string;
  producao?: number | string;
  status?: boolean | string;
  vacinas?: unknown[];
};

type DbSchema = {
  ovelhas: OvelhaDbRecord[];
  usuarios?: Array<{ id: string }>;
  $schema?: string;
};

async function readDb(): Promise<DbSchema> {
  try {
    const raw = await fs.readFile(DB_PATH, "utf-8");
    return JSON.parse(raw);
  } catch {
    return { ovelhas: [] };
  }
}

async function writeDb(data: DbSchema): Promise<void> {
  await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2), "utf-8");
}

function extrairUsuarioId(request: Request, bodyUsuarioId?: unknown): string {
  const { searchParams } = new URL(request.url);
  const queryId = searchParams.get("usuarioId")?.trim();
  const headerId = request.headers.get("x-usuario-id")?.trim();
  const bodyId =
    typeof bodyUsuarioId === "string" ? bodyUsuarioId.trim() : "";

  return bodyId || queryId || headerId || "";
}

export async function GET(request: Request) {
  const usuarioId = extrairUsuarioId(request);
  if (!usuarioId) {
    return NextResponse.json(
      { error: "Usuário não autenticado." },
      { status: 401 }
    );
  }

  const db = await readDb();
  const ovelhasDoUsuario = (db.ovelhas ?? []).filter(
    (o) => o.usuarioId === usuarioId
  );
  return NextResponse.json(ovelhasDoUsuario);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const usuarioId = extrairUsuarioId(request, body.usuarioId);

    if (!usuarioId) {
      return NextResponse.json(
        { error: "Usuário não autenticado." },
        { status: 401 }
      );
    }

    const db = await readDb();
    if (!Array.isArray(db.ovelhas)) {
      db.ovelhas = [];
    }

    const brinco = (body.brinco ?? "").trim().toUpperCase();
    if (!brinco) {
      return NextResponse.json(
        { error: "O brinco da ovelha é obrigatório." },
        { status: 400 }
      );
    }

    const indexExistente = db.ovelhas.findIndex(
      (o) =>
        o.usuarioId === usuarioId &&
        (o.brinco ?? "").toUpperCase() === brinco
    );

    const idGerado =
      indexExistente >= 0 && db.ovelhas[indexExistente].id
        ? db.ovelhas[indexExistente].id
        : `OVL-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

    const novaOvelha: OvelhaDbRecord = {
      id: idGerado,
      usuarioId,
      brinco,
      nome: body.nome ?? "",
      raca: body.raca ?? "Dorper",
      idade: Number(body.idade ?? 0),
      peso: Number(body.peso ?? 0),
      producao: Number(body.producao ?? 0),
      status:
        typeof body.status === "string"
          ? body.status === "true"
          : Boolean(body.status ?? true),
      vacinas: Array.isArray(body.vacinas) ? body.vacinas : [],
    };

    if (indexExistente >= 0) {
      db.ovelhas[indexExistente] = {
        ...db.ovelhas[indexExistente],
        ...novaOvelha,
        usuarioId,
      };
    } else {
      db.ovelhas.push(novaOvelha);
    }

    await writeDb(db);
    return NextResponse.json(novaOvelha, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: "Erro ao cadastrar ovelha no banco de dados.", details: String(error) },
      { status: 500 }
    );
  }
}
