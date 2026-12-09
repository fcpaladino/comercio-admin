import { Navigate } from 'react-router-dom';

import { paths } from 'src/routes/paths';

import { useAuthContext } from './auth-context';

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { authenticated } = useAuthContext();
  return authenticated ? <>{children}</> : <Navigate to={paths.auth.signIn} replace />;
}
