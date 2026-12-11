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
import { useAuthContext } from 'src/auth/auth-context';
import { DashboardContent } from 'src/layouts/dashboard';

// ----------------------------------------------------------------------

export default function ProfilePage() {
  const { updateUser } = useAuthContext();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api<{ name: string; email: string }>('/me')
      .then((u) => {
        setName(u.name);
        setEmail(u.email);
      })
      .catch((e) => toast.error((e as Error).message));
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const u = await api<{ name: string; email: string }>('/me', { method: 'PUT', body: { name, email } });
      updateUser(u);
      toast.success('Perfil atualizado.');
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Helmet><title>Perfil | {CONFIG.site.name}</title></Helmet>
      <DashboardContent>
      <Typography variant="h4" sx={{ mb: 3 }}>Perfil</Typography>
      <Card sx={{ p: 3, maxWidth: 560 }}>
        <Stack component="form" onSubmit={submit} spacing={2.5}>
          <TextField label="Nome" value={name} onChange={(e) => setName(e.target.value)} required fullWidth />
          <TextField label="E-mail" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required fullWidth />
          <Stack direction="row" justifyContent="flex-end">
            <LoadingButton type="submit" variant="contained" loading={saving}>Salvar</LoadingButton>
          </Stack>
        </Stack>
      </Card>
      </DashboardContent>
    </>
  );
}
