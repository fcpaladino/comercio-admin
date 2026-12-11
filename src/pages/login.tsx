import { useState } from 'react';
import { Helmet } from 'react-helmet-async';

import Link from '@mui/material/Link';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import LoadingButton from '@mui/lab/LoadingButton';

import { useRouter } from 'src/routes/hooks';
import { RouterLink } from 'src/routes/components';
import { CONFIG } from 'src/config-global';

import { useAuthContext } from 'src/auth/auth-context';

import { AuthCard } from './auth-card';

// ----------------------------------------------------------------------

export default function LoginPage() {
  const router = useRouter();
  const { signIn } = useAuthContext();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signIn(email, password);
      router.replace('/');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Helmet><title>Entrar | {CONFIG.site.name}</title></Helmet>

      <AuthCard subtitle="Entre para acessar o painel administrativo">
        <Stack component="form" onSubmit={submit} spacing={2.5}>
          {error && <Alert severity="error">{error}</Alert>}
          <TextField label="E-mail" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required fullWidth />
          <TextField label="Senha" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required fullWidth />
          <LoadingButton type="submit" size="large" variant="contained" color="primary" loading={loading}>
            Entrar
          </LoadingButton>
          <Link component={RouterLink} href="/esqueci-senha" variant="body2" textAlign="center">Esqueci minha senha</Link>
        </Stack>
      </AuthCard>
    </>
  );
}
