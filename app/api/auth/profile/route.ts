import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

const DB_PATH = path.join(process.cwd(), "db.json");

type UsuarioDbRecord = {
  id: string;
  nome: string;
  email: string;
  senha?: string;
  cargo?: string;
  avatar?: string;
  criadoEm?: string;
};

type DbSchema = {
  ovelhas?: unknown[];
  usuarios?: UsuarioDbRecord[];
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

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const id = typeof body.id === "string" ? body.id.trim() : "";
    const nome = typeof body.nome === "string" ? body.nome.trim() : "";
    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const cargo = typeof body.cargo === "string" ? body.cargo.trim() : "";
    const senhaAtual =
      typeof body.senhaAtual === "string" ? body.senhaAtual : "";
    const novaSenha = typeof body.novaSenha === "string" ? body.novaSenha : "";

    if (!id) {
      return NextResponse.json(
        { error: "Usuário não identificado." },
        { status: 401 }
      );
    }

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

    const db = await readDb();
    if (!Array.isArray(db.usuarios)) {
      db.usuarios = [];
    }

    const index = db.usuarios.findIndex((u) => u.id === id);
    if (index === -1) {
      return NextResponse.json(
        { error: "Conta não encontrada no banco de dados." },
        { status: 404 }
      );
    }

    const emailEmUso = db.usuarios.find(
      (u) => u.id !== id && (u.email ?? "").toLowerCase() === email
    );
    if (emailEmUso) {
      return NextResponse.json(
        { error: `O email "${email}" já está em uso por outra conta.` },
        { status: 409 }
      );
    }

    const usuarioAtual = db.usuarios[index];
    let senhaAtualizada = usuarioAtual.senha;

    if (novaSenha) {
      if (novaSenha.length < 6) {
        return NextResponse.json(
          { error: "A nova senha deve ter no mínimo 6 caracteres." },
          { status: 400 }
        );
      }

      if (!senhaAtual || usuarioAtual.senha !== senhaAtual) {
        return NextResponse.json(
          { error: "A senha atual informada está incorreta." },
          { status: 401 }
        );
      }

      senhaAtualizada = novaSenha;
    }

    const usuarioAtualizado: UsuarioDbRecord = {
      ...usuarioAtual,
      nome,
      email,
      cargo: cargo || usuarioAtual.cargo || "Criador & Gestor",
      senha: senhaAtualizada,
    };

    db.usuarios[index] = usuarioAtualizado;
    await writeDb(db);

    const usuarioSemSenha: Omit<UsuarioDbRecord, "senha"> & { senha?: string } = {
      ...usuarioAtualizado,
    };
    delete usuarioSemSenha.senha;

    return NextResponse.json({
      mensagem: "Dados da conta atualizados com sucesso!",
      usuario: usuarioSemSenha,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Erro interno ao atualizar dados da conta.",
        details: String(error),
      },
      { status: 500 }
    );
  }
}
