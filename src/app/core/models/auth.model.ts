export type Perfil = 'ADMIN' | 'PROFESSOR' | 'ALUNO';

export const STAFF: readonly Perfil[] = ['ADMIN', 'PROFESSOR'];

export const PERFIS_ORDER: readonly Perfil[] = ['ALUNO', 'PROFESSOR', 'ADMIN'];

export const PERFIL_LABEL: Record<Perfil, string> = {
  ADMIN: 'Administrador',
  PROFESSOR: 'Professor',
  ALUNO: 'Aluno',
};

export interface Credentials {
  username: string;
  password: string;
}

export interface AuthUser {
  id: string;
  name: string;
  username: string;
  email: string;
  perfis: Perfil[];
}

export interface AuthSession {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  user: AuthUser;
}
