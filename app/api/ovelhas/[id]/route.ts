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

function extrairUsuarioId(request: Request): string {
  const { searchParams } = new URL(request.url);
  const queryId = searchParams.get("usuarioId")?.trim();
  const headerId = request.headers.get("x-usuario-id")?.trim();
  return queryId || headerId || "";
}

function encontraOvelhaDoUsuario(
  ovelha: OvelhaDbRecord,
  paramId: string,
  usuarioId: string
): boolean {
  if (ovelha.usuarioId !== usuarioId) {
    return false;
  }
  return (
    String(ovelha.id ?? "").toUpperCase() === paramId ||
    String(ovelha.brinco ?? "").toUpperCase() === paramId
  );
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  const usuarioId = extrairUsuarioId(request);
  if (!usuarioId) {
    return NextResponse.json(
      { error: "Usuário não autenticado." },
      { status: 401 }
    );
  }

  const resolvedParams = await params;
  const paramId = decodeURIComponent(resolvedParams.id).trim().toUpperCase();

  const db = await readDb();
  const ovelha = (db.ovelhas ?? []).find((o) =>
    encontraOvelhaDoUsuario(o, paramId, usuarioId)
  );

  if (!ovelha) {
    return NextResponse.json({ error: "Ovelha não encontrada" }, { status: 404 });
  }

  return NextResponse.json(ovelha);
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    const usuarioId = extrairUsuarioId(request);
    if (!usuarioId) {
      return NextResponse.json(
        { error: "Usuário não autenticado." },
        { status: 401 }
      );
    }

    const resolvedParams = await params;
    const paramId = decodeURIComponent(resolvedParams.id).trim().toUpperCase();
    const body = await request.json();

    const db = await readDb();
    const index = (db.ovelhas ?? []).findIndex((o) =>
      encontraOvelhaDoUsuario(o, paramId, usuarioId)
    );

    if (index === -1) {
      return NextResponse.json({ error: "Ovelha não encontrada" }, { status: 404 });
    }

    const dadosAtualizaveis = { ...(body ?? {}) };
    delete dadosAtualizaveis.usuarioId;
    delete dadosAtualizaveis.id;

    const atualizada: OvelhaDbRecord = {
      ...db.ovelhas[index],
      ...dadosAtualizaveis,
      usuarioId,
    };
    db.ovelhas[index] = atualizada;

    await writeDb(db);
    return NextResponse.json(atualizada);
  } catch (error) {
    return NextResponse.json(
      { error: "Erro ao atualizar ovelha", details: String(error) },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    const usuarioId = extrairUsuarioId(request);
    if (!usuarioId) {
      return NextResponse.json(
        { error: "Usuário não autenticado." },
        { status: 401 }
      );
    }

    const resolvedParams = await params;
    const paramId = decodeURIComponent(resolvedParams.id).trim().toUpperCase();

    const db = await readDb();
    const index = (db.ovelhas ?? []).findIndex((o) =>
      encontraOvelhaDoUsuario(o, paramId, usuarioId)
    );

    if (index === -1) {
      return NextResponse.json({ error: "Ovelha não encontrada" }, { status: 404 });
    }

    const [ovelhaRemovida] = db.ovelhas.splice(index, 1);

    await writeDb(db);
    return NextResponse.json({ success: true, removida: ovelhaRemovida });
  } catch (error) {
    return NextResponse.json(
      { error: "Erro ao excluir ovelha", details: String(error) },
      { status: 500 }
    );
  }
}
