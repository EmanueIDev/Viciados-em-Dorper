export type Usuario = {
  id: string;
  nome: string;
  email: string;
  senha?: string;
  cargo?: string;
  avatar?: string;
  criadoEm?: string;
};

export type CadastroUsuario = {
  nome: string;
  email: string;
  senha: string;
  confirmarSenha: string;
};

export type LoginCredenciais = {
  email: string;
  senha: string;
};

export type AtualizarContaPayload = {
  id: string;
  nome: string;
  email: string;
  cargo?: string;
  senhaAtual?: string;
  novaSenha?: string;
};
