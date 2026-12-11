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
  $schema?: string;
};

async function readDb(): Promise<DbSchema> {
  try {
    const raw = await fs.readFile(DB_PATH, "utf-8");
    return JSON.parse(raw);
  } catch {
    return { usuarios: [] };
  }
}

async function writeDb(data: DbSchema): Promise<void> {
  await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2), "utf-8");
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const nome = (body.nome ?? "").trim();
    const email = (body.email ?? "").trim().toLowerCase();
    const senha = body.senha ?? "";

    if (!nome) {
      return NextResponse.json(
        { error: "O nome completo é obrigatório." },
        { status: 400 }
      );
    }

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Informe um endereço de email válido." },
        { status: 400 }
      );
    }

    if (!senha || senha.length < 6) {
      return NextResponse.json(
        { error: "A senha deve ter no mínimo 6 caracteres." },
        { status: 400 }
      );
    }

    const db = await readDb();
    if (!Array.isArray(db.usuarios)) {
      db.usuarios = [];
    }

    const usuarioExistente = db.usuarios.find(
      (u) => (u.email ?? "").toLowerCase() === email
    );

    if (usuarioExistente) {
      return NextResponse.json(
        { error: `O email "${email}" já está cadastrado no sistema.` },
        { status: 409 }
      );
    }

    const novoUsuario = {
      id: "USR-" + Date.now(),
      nome,
      email,
      senha,
      cargo: "Criador & Gestor",
      criadoEm: new Date().toISOString(),
    };

    db.usuarios.push(novoUsuario);
    await writeDb(db);

    const { senha: _, ...usuarioSemSenha } = novoUsuario;

    return NextResponse.json(
      {
        mensagem: "Usuário cadastrado com sucesso!",
        usuario: usuarioSemSenha,
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error: "Erro interno ao cadastrar usuário.",
        details: String(error),
      },
      { status: 500 }
    );
  }
}
