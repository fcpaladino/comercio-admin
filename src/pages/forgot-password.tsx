import { useState } from 'react';
import { Helmet } from 'react-helmet-async';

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

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api('/forgot-password', { method: 'POST', body: { email } });
      setSent(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Helmet><title>Esqueci minha senha | {CONFIG.site.name}</title></Helmet>
      <AuthCard subtitle="Informe seu e-mail para receber o link de redefinição">
        <Stack component="form" onSubmit={submit} spacing={2.5}>
          {error && <Alert severity="error">{error}</Alert>}
          {sent && (
            <Alert severity="success">
              Se este e-mail tiver uma conta, enviamos um link para redefinir a senha. Ele vale por 1 hora.
            </Alert>
          )}
          <TextField label="E-mail" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required fullWidth />
          <LoadingButton type="submit" size="large" variant="contained" loading={loading}>
            Enviar link
          </LoadingButton>
          <Link component={RouterLink} href="/login" variant="body2" textAlign="center">Voltar para o login</Link>
        </Stack>
      </AuthCard>
    </>
  );
}
