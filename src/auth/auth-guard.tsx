import { Navigate } from 'react-router-dom';

import { paths } from 'src/routes/paths';

import { useAuthContext } from './auth-context';

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { authenticated } = useAuthContext();
  return authenticated ? <>{children}</> : <Navigate to={paths.auth.signIn} replace />;
}

/** Telas só da equipe: o cliente cai na própria área. */
export function StaffGuard({ children }: { children: React.ReactNode }) {
  const { isStaff } = useAuthContext();
  return isStaff ? <>{children}</> : <Navigate to={paths.my.properties} replace />;
}

/** Página inicial: painel para a equipe, "meus imóveis" para o cliente. */
export function Home({ children }: { children: React.ReactNode }) {
  const { isStaff } = useAuthContext();
  return isStaff ? <>{children}</> : <Navigate to={paths.my.properties} replace />;
}
