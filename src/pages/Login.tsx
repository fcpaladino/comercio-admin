import { useState } from 'react';
import { Helmet } from 'react-helmet-async';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import LoadingButton from '@mui/lab/LoadingButton';

import { useRouter } from 'src/routes/hooks';
import { CONFIG } from 'src/config-global';

import { useAuthContext } from 'src/auth/auth-context';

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

      <Box
        sx={{
          minHeight: '100vh',
          display: 'grid',
          placeItems: 'center',
          p: 2,
          background: 'radial-gradient(circle at 50% 30%, #12306B 0%, #0A1F44 70%)',
        }}
      >
        <Card sx={{ p: { xs: 3, sm: 5 }, width: 1, maxWidth: 440 }}>
          <Stack alignItems="center" spacing={1} sx={{ mb: 4 }}>
            <Box component="img" src="/logo/logo-icon.svg" alt="" sx={{ width: 72 }} />
            <Typography variant="h4" sx={{ fontWeight: 800 }}>
              <Box component="span" sx={{ color: '#0A1F44' }}>Comércio</Box>
              <Box component="span" sx={{ color: 'secondary.main' }}>Local</Box>
            </Typography>
            <Typography variant="body2" color="text.secondary">Entre para acessar o painel administrativo</Typography>
          </Stack>

          <Stack component="form" onSubmit={submit} spacing={2.5}>
            {error && <Alert severity="error">{error}</Alert>}
            <TextField label="E-mail" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required fullWidth />
            <TextField label="Senha" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required fullWidth />
            <LoadingButton type="submit" size="large" variant="contained" color="primary" loading={loading}>
              Entrar
            </LoadingButton>
          </Stack>
        </Card>
      </Box>
    </>
  );
}
