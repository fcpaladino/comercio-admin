import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useSearchParams } from 'react-router-dom';

import Link from '@mui/material/Link';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import LoadingButton from '@mui/lab/LoadingButton';

import { api } from 'src/api';
import { CONFIG } from 'src/config-global';
import { RouterLink } from 'src/routes/components';

import { AuthCard } from './auth-card';

// ----------------------------------------------------------------------

export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const mismatch = confirm !== '' && confirm !== password;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirm) return setError('As senhas não coincidem.');
    setError('');
    setLoading(true);
    try {
      await api('/reset-password', { method: 'POST', body: { token, password } });
      setDone(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Helmet><title>Redefinir senha | {CONFIG.site.name}</title></Helmet>
      <AuthCard subtitle="Escolha uma nova senha para sua conta">
        {done ? (
          <Stack spacing={2.5}>
            <Alert severity="success">Senha alterada! Já pode entrar com a nova senha.</Alert>
            <Link component={RouterLink} href="/login" variant="subtitle2" textAlign="center">Ir para o login</Link>
          </Stack>
        ) : !token ? (
          <Stack spacing={2.5}>
            <Alert severity="error">Link inválido. Peça um novo link de redefinição.</Alert>
            <Link component={RouterLink} href="/esqueci-senha" variant="subtitle2" textAlign="center">Pedir novo link</Link>
          </Stack>
        ) : (
          <Stack component="form" onSubmit={submit} spacing={2.5}>
            {error && <Alert severity="error">{error}</Alert>}
            <TextField label="Nova senha" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} helperText="8+ caracteres, com letras e números." required fullWidth />
            <TextField label="Confirme a nova senha" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} error={mismatch} helperText={mismatch ? 'As senhas não coincidem.' : ' '} required fullWidth />
            <LoadingButton type="submit" size="large" variant="contained" loading={loading}>
              Redefinir senha
            </LoadingButton>
          </Stack>
        )}
      </AuthCard>
    </>
  );
}
