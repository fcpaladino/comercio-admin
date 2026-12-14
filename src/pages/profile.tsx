import { toast } from 'sonner';
import { Helmet } from 'react-helmet-async';
import { useRef, useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import LoadingButton from '@mui/lab/LoadingButton';

import { api, uploadFiles } from 'src/api';
import { CONFIG } from 'src/config-global';
import { useAuthContext } from 'src/auth/auth-context';
import { DashboardContent } from 'src/layouts/dashboard';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

type Me = {
  name: string; email: string; site_enabled: boolean;
  display_name: string | null; slug: string | null; avatar: string | null; cover: string | null;
};

const toSlug = (v: string) =>
  v.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+/, '').slice(0, 40);

export default function ProfilePage() {
  const { updateUser } = useAuthContext();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [saving, setSaving] = useState(false);

  const [me, setMe] = useState<Me | null>(null);
  const [displayName, setDisplayName] = useState('');
  const [slug, setSlug] = useState('');
  const [savingSite, setSavingSite] = useState(false);
  const [busy, setBusy] = useState<'avatar' | 'cover' | null>(null);
  const avatarInput = useRef<HTMLInputElement>(null);
  const coverInput = useRef<HTMLInputElement>(null);

  const applyMe = (u: Me) => {
    setMe(u);
    setDisplayName(u.display_name || '');
    setSlug(u.slug || '');
  };

  useEffect(() => {
    api<Me>('/me')
      .then((u) => {
        setName(u.name);
        setEmail(u.email);
        applyMe(u);
        if (u.site_enabled && !u.display_name) setDisplayName(u.name);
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

  async function saveSite(e: React.FormEvent) {
    e.preventDefault();
    setSavingSite(true);
    try {
      applyMe(await api<Me>('/me/site', { method: 'PUT', body: { display_name: displayName, slug } }));
      toast.success('Página atualizada.');
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSavingSite(false);
    }
  }

  async function upload(kind: 'avatar' | 'cover', file?: File) {
    if (!file) return;
    setBusy(kind);
    try {
      const fd = new FormData();
      fd.append('image', file);
      applyMe(await uploadFiles<Me>(`/me/${kind}`, fd));
      toast.success(kind === 'avatar' ? 'Avatar atualizado.' : 'Capa atualizada.');
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(null);
    }
  }

  async function removeImage(kind: 'avatar' | 'cover') {
    setBusy(kind);
    try {
      applyMe(await api<Me>(`/me/${kind}`, { method: 'DELETE' }));
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(null);
    }
  }

  const pageUrl = me?.slug ? `${CONFIG.site.publicUrl}/anunciante/${me.slug}` : null;

  return (
    <>
      <Helmet><title>Perfil | {CONFIG.site.name}</title></Helmet>
      <DashboardContent>
        <Typography variant="h4" sx={{ mb: 3 }}>Perfil</Typography>
        <Stack spacing={3} sx={{ maxWidth: 720 }}>
          <Card sx={{ p: 3 }}>
            <Stack component="form" onSubmit={submit} spacing={2.5}>
              <TextField label="Nome" value={name} onChange={(e) => setName(e.target.value)} required fullWidth />
              <TextField label="E-mail" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required fullWidth />
              <Stack direction="row" justifyContent="flex-end">
                <LoadingButton type="submit" variant="contained" loading={saving}>Salvar</LoadingButton>
              </Stack>
            </Stack>
          </Card>

          {me?.site_enabled && (
            <Card sx={{ overflow: 'hidden' }}>
              <Box
                sx={{
                  position: 'relative', height: { xs: 130, sm: 190 }, bgcolor: 'grey.300',
                  background: me.cover ? `url(${me.cover}) center / cover` : 'linear-gradient(135deg, #1f6f5c, #4fb286)',
                }}
              >
                <Stack direction="row" spacing={1} sx={{ position: 'absolute', right: 12, bottom: 12 }}>
                  {me.cover && <Button size="small" variant="contained" color="inherit" disabled={busy === 'cover'} onClick={() => removeImage('cover')}>Remover</Button>}
                  <Button size="small" variant="contained" color="inherit" disabled={busy === 'cover'} startIcon={<Iconify icon="solar:camera-add-bold" />} onClick={() => coverInput.current?.click()}>
                    {busy === 'cover' ? 'Enviando…' : 'Trocar capa'}
                  </Button>
                </Stack>
                <input ref={coverInput} hidden type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => { upload('cover', e.target.files?.[0]); e.target.value = ''; }} />
              </Box>

              <Stack spacing={2.5} sx={{ p: 3, pt: 0 }}>
                <Stack direction="row" alignItems="flex-end" spacing={2} sx={{ mt: -6 }}>
                  <Avatar src={me.avatar || undefined} sx={{ width: 104, height: 104, border: '4px solid #fff', fontSize: 36 }}>
                    {(displayName || name).slice(0, 1).toUpperCase()}
                  </Avatar>
                  <Stack direction="row" spacing={1} sx={{ pb: 1 }}>
                    <Button size="small" variant="outlined" disabled={busy === 'avatar'} onClick={() => avatarInput.current?.click()}>
                      {busy === 'avatar' ? 'Enviando…' : 'Trocar avatar'}
                    </Button>
                    {me.avatar && <Button size="small" color="inherit" disabled={busy === 'avatar'} onClick={() => removeImage('avatar')}>Remover</Button>}
                    <input ref={avatarInput} hidden type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => { upload('avatar', e.target.files?.[0]); e.target.value = ''; }} />
                  </Stack>
                </Stack>

                <Typography variant="subtitle1">Sua página de anúncios</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: -1.5 }}>
                  Um mini site com a sua marca, listando todos os seus imóveis. Imagens JPG, PNG ou WEBP de até 2 MB (capa ideal: 1600 × 560).
                </Typography>
                <Stack component="form" onSubmit={saveSite} spacing={2.5}>
                  <TextField label="Nome visível" value={displayName} onChange={(e) => setDisplayName(e.target.value)} required fullWidth helperText="É o nome que aparece na sua página e nos anúncios." />
                  <TextField
                    label="Endereço da página" value={slug} onChange={(e) => setSlug(toSlug(e.target.value))} required fullWidth
                    InputProps={{ startAdornment: <Typography variant="body2" color="text.secondary" sx={{ mr: 0.5, whiteSpace: 'nowrap' }}>/anunciante/</Typography> }}
                    helperText="Só letras minúsculas, números e hífens (mínimo 3 caracteres)."
                  />
                  <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1}>
                    {pageUrl ? (
                      <Button href={pageUrl} target="_blank" rel="noopener" startIcon={<Iconify icon="eva:external-link-fill" />}>Ver minha página</Button>
                    ) : <span />}
                    <LoadingButton type="submit" variant="contained" loading={savingSite}>Salvar página</LoadingButton>
                  </Stack>
                </Stack>
              </Stack>
            </Card>
          )}
        </Stack>
      </DashboardContent>
    </>
  );
}
