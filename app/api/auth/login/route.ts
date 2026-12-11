import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

const DB_PATH = path.join(process.cwd(), "db.json");

type DbSchema = {
  ovelhas?: any[];
  usuarios?: Array<{
    id: string;
    nome: string;
    email: string;
    senha?: string;
    cargo?: string;
    avatar?: string;
    criadoEm?: string;
  }>;
};

async function readDb(): Promise<DbSchema> {
  try {
    const raw = await fs.readFile(DB_PATH, "utf-8");
    return JSON.parse(raw);
  } catch {
    return { usuarios: [] };
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const loginOuEmail = (body.email ?? body.login ?? "").trim().toLowerCase();
    const senha = body.senha ?? "";

    if (!loginOuEmail || !senha) {
      return NextResponse.json(
        { error: "Informe o email (ou usuário) e a senha." },
        { status: 400 }
      );
    }

    const db = await readDb();
    const usuarios = db.usuarios ?? [];

    const usuario = usuarios.find(
      (u) =>
        (u.email ?? "").toLowerCase() === loginOuEmail ||
        (u.nome ?? "").toLowerCase() === loginOuEmail
    );

    if (!usuario || usuario.senha !== senha) {
      return NextResponse.json(
        { error: "Email/usuário ou senha incorretos." },
        { status: 401 }
      );
    }

    const { senha: _, ...usuarioAutenticado } = usuario;

    return NextResponse.json({
      mensagem: "Login realizado com sucesso!",
      usuario: usuarioAutenticado,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Erro interno no servidor ao realizar login.", details: String(error) },
      { status: 500 }
    );
  }
}
