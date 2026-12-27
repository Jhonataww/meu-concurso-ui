import { Perfil } from './auth.model';

export interface Usuario {
  id: number;
  nome: string;
  login: string;
  email: string;
  ativo: boolean;
  perfis: Perfil[];
  ultimoLogin: string | null;
  dataInclusao: string;
}

export interface UsuarioRequest {
  nome: string;
  login: string;
  email: string;
  senha: string;
  perfis: Perfil[];
}
