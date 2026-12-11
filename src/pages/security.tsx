import { toast } from 'sonner';
import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';

import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import LoadingButton from '@mui/lab/LoadingButton';

import { api } from 'src/api';
import { CONFIG } from 'src/config-global';
import { DashboardContent } from 'src/layouts/dashboard';

// ----------------------------------------------------------------------

export default function SecurityPage() {
  const [current, setCurrent] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [changedAt, setChangedAt] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api<{ password_changed_at: string | null }>('/me').then((u) => setChangedAt(u.password_changed_at)).catch(() => {});
  }, []);

  const mismatch = confirm !== '' && confirm !== password;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirm) return toast.error('As senhas não coincidem.');
    setSaving(true);
    try {
      await api('/me/password', { method: 'PUT', body: { currentPassword: current, password } });
      setCurrent('');
      setPassword('');
      setConfirm('');
      setChangedAt(new Date().toISOString());
      toast.success('Senha alterada.');
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Helmet><title>Segurança | {CONFIG.site.name}</title></Helmet>
      <DashboardContent>
      <Typography variant="h4" sx={{ mb: 3 }}>Segurança</Typography>
      <Card sx={{ p: 3, maxWidth: 560 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>Alterar senha</Typography>
        <Stack component="form" onSubmit={submit} spacing={2.5}>
          <TextField label="Senha atual" type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} required fullWidth />
          <TextField label="Nova senha" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} helperText="8+ caracteres, com letras e números." required fullWidth />
          <TextField label="Confirme a nova senha" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} error={mismatch} helperText={mismatch ? 'As senhas não coincidem.' : ' '} required fullWidth />
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Typography variant="caption" color="text.secondary">
              {changedAt ? `Última troca: ${new Date(changedAt).toLocaleString('pt-BR')}` : ''}
            </Typography>
            <LoadingButton type="submit" variant="contained" loading={saving}>Alterar senha</LoadingButton>
          </Stack>
        </Stack>
      </Card>
      </DashboardContent>
    </>
  );
}
