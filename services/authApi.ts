import {
  AtualizarContaPayload,
  CadastroUsuario,
  LoginCredenciais,
  Usuario,
} from "@/entities/usuario";

const API_BASE = "/api/auth";

export async function loginUsuario(credenciais: LoginCredenciais): Promise<Usuario> {
  const response = await fetch(`${API_BASE}/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(credenciais),
  });

  const dados = await response.json();

  if (!response.ok) {
    throw new Error(dados.error || "Falha ao realizar login.");
  }

  return dados.usuario as Usuario;
}

export async function cadastrarNovoUsuario(dadosCadastro: CadastroUsuario): Promise<Usuario> {
  const response = await fetch(`${API_BASE}/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(dadosCadastro),
  });

  const dados = await response.json();

  if (!response.ok) {
    throw new Error(dados.error || "Falha ao cadastrar usuário.");
  }

  return dados.usuario as Usuario;
}

export async function atualizarContaUsuario(
  dadosAtualizacao: AtualizarContaPayload
): Promise<Usuario> {
  const response = await fetch(`${API_BASE}/profile`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(dadosAtualizacao),
  });

  const dados = await response.json();

  if (!response.ok) {
    throw new Error(dados.error || "Falha ao atualizar os dados da conta.");
  }

  return dados.usuario as Usuario;
}
