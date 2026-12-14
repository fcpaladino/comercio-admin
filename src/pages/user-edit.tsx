import { toast } from 'sonner';
import { Helmet } from 'react-helmet-async';
import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';

import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Switch from '@mui/material/Switch';
import Divider from '@mui/material/Divider';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Autocomplete from '@mui/material/Autocomplete';
import LoadingButton from '@mui/lab/LoadingButton';
import FormControlLabel from '@mui/material/FormControlLabel';

import { paths } from 'src/routes/paths';

import { api } from 'src/api';
import { CONFIG } from 'src/config-global';

import { Iconify } from 'src/components/iconify';
import { DashboardContent } from 'src/layouts/dashboard';

// ----------------------------------------------------------------------

type Role = 'admin' | 'client';
type Form = { name: string; email: string; password: string; role: Role; active: boolean; max_photos: number; site_enabled: boolean; slug?: string | null };
type Co = { id: number; name: string; city_name?: string; uf?: string };

const EMPTY: Form = { name: '', email: '', password: '', role: 'client', active: true, max_photos: 5, site_enabled: false };

/** Empresas que o cliente pode editar. */
function CompanyLinks({ userId }: { userId: number }) {
  const [linked, setLinked] = useState<Co[]>([]);
  const [options, setOptions] = useState<Co[]>([]);
  const [input, setInput] = useState('');

  const load = useCallback(() => {
    api<Co[]>(`/users/${userId}/companies`).then(setLinked).catch((e) => toast.error((e as Error).message));
  }, [userId]);

  useEffect(load, [load]);

  useEffect(() => {
    if (input.trim().length < 2) {
      setOptions([]);
      return undefined;
    }
    const t = setTimeout(() => {
      api<{ items: Co[] }>(`/companies?q=${encodeURIComponent(input.trim())}&perPage=10`)
        .then((r) => setOptions(r.items))
        .catch(() => {});
    }, 250);
    return () => clearTimeout(t);
  }, [input]);

  async function add(c: Co | null) {
    if (!c) return;
    try {
      await api(`/users/${userId}/companies`, { method: 'POST', body: { company_id: c.id } });
      setInput('');
      load();
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  async function remove(c: Co) {
    try {
      await api(`/users/${userId}/companies/${c.id}`, { method: 'DELETE' });
      load();
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  return (
    <Stack spacing={1.5}>
      <Typography variant="subtitle2">Empresas que este cliente pode editar</Typography>
      <Stack direction="row" flexWrap="wrap" gap={1}>
        {linked.length === 0 && <Typography variant="body2" color="text.secondary">Nenhuma empresa vinculada.</Typography>}
        {linked.map((c) => <Chip key={c.id} label={`${c.name}${c.city_name ? ` · ${c.city_name}` : ''}`} onDelete={() => remove(c)} />)}
      </Stack>
      <Autocomplete
        size="small"
        options={options}
        value={null}
        inputValue={input}
        onInputChange={(_, v, reason) => reason !== 'reset' && setInput(v)}
        onChange={(_, v) => add(v)}
        filterOptions={(o) => o.filter((c) => !linked.some((l) => l.id === c.id))}
        getOptionLabel={(c) => c.name}
        renderOption={(props, c) => <li {...props} key={c.id}>{c.name}{c.city_name ? ` — ${c.city_name}` : ''}</li>}
        noOptionsText={input.trim().length < 2 ? 'Digite ao menos 2 letras' : 'Nenhuma empresa encontrada'}
        renderInput={(params) => <TextField {...params} label="Buscar empresa para vincular" />}
      />
    </Stack>
  );
}

export default function UserEditPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [search] = useSearchParams();
  const userId = id ? Number(id) : null;
  const [form, setForm] = useState<Form>({ ...EMPTY, role: search.get('perfil') === 'admin' ? 'admin' : 'client' });
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(!!userId);

  useEffect(() => {
    if (!userId) return;
    api<Form & { id: number }>(`/users/${userId}`)
      .then((u) => setForm({ name: u.name, email: u.email, password: '', role: u.role, active: u.active, max_photos: u.max_photos ?? 5, site_enabled: !!u.site_enabled, slug: u.slug }))
      .catch((e) => { toast.error((e as Error).message); navigate(paths.users.root); })
      .finally(() => setLoading(false));
  }, [userId, navigate]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const base = { name: form.name, email: form.email, role: form.role, max_photos: Number(form.max_photos) || 5, site_enabled: form.site_enabled, ...(form.password ? { password: form.password } : {}) };
      if (userId) {
        await api(`/users/${userId}`, { method: 'PATCH', body: { ...base, active: form.active } });
        toast.success('Usuário salvo.');
        setForm((f) => ({ ...f, password: '' }));
      } else {
        const r = await api<{ id: number; role: Role; invited?: boolean }>('/users', { method: 'POST', body: base });
        toast.success(r.invited ? 'Cliente criado. Enviamos um e-mail para ele criar a senha.' : 'Usuário criado.');
        // Cliente novo: abre a página de edição para vincular as empresas.
        navigate(r.role === 'client' ? paths.users.edit(r.id) : paths.users.root, { replace: true });
      }
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  const isNew = !userId;
  const passwordRequired = isNew && form.role === 'admin';
  const title = isNew ? (form.role === 'client' ? 'Novo cliente' : 'Novo usuário') : 'Editar usuário';
  const siteUrl = form.slug ? `${CONFIG.site.publicUrl}/anunciante/${form.slug}` : null;

  return (
    <>
      <Helmet><title>{title} | {CONFIG.site.name}</title></Helmet>
      <DashboardContent>
        <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 3 }}>
          <Button color="inherit" startIcon={<Iconify icon="eva:arrow-ios-back-fill" />} onClick={() => navigate(paths.users.root)}>Voltar</Button>
          <Typography variant="h4">{title}</Typography>
        </Stack>

        <Stack spacing={3} sx={{ maxWidth: 720 }}>
          <Card sx={{ p: 3 }}>
            <Stack component="form" onSubmit={save} spacing={2.5}>
              <TextField
                select fullWidth label="Perfil" value={form.role} disabled={loading}
                onChange={(e) => setForm({ ...form, role: e.target.value as Role })}
                helperText={form.role === 'client'
                  ? 'Cliente: edita só a empresa vinculada e gerencia os próprios imóveis.'
                  : 'Equipe: acesso total ao painel administrativo.'}
              >
                <MenuItem value="client">Cliente</MenuItem>
                <MenuItem value="admin">Equipe (admin)</MenuItem>
              </TextField>
              <TextField label="Nome" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required fullWidth />
              <TextField label="E-mail" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required fullWidth />
              <TextField
                label={isNew ? 'Senha' : 'Nova senha (opcional)'}
                type="password"
                autoComplete="new-password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                helperText={isNew && form.role === 'client'
                  ? 'Deixe em branco para o cliente receber um e-mail e criar a própria senha.'
                  : '8+ caracteres, com letras e números.'}
                required={passwordRequired}
                fullWidth
              />
              <TextField
                label="Máximo de fotos por imóvel" type="number" value={form.max_photos}
                onChange={(e) => setForm({ ...form, max_photos: e.target.value as unknown as number })}
                inputProps={{ min: 1, max: 50 }} helperText="Padrão 5. Aumente para quem tiver plano com mais fotos." fullWidth
              />
              {!isNew && (
                <FormControlLabel
                  control={<Switch checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />}
                  label="Ativo (acesso liberado)"
                />
              )}

              <Divider />
              <div>
                <FormControlLabel
                  control={<Switch checked={form.site_enabled} onChange={(e) => setForm({ ...form, site_enabled: e.target.checked })} />}
                  label="Mini site de anúncios (página própria com a marca dele)"
                />
                <Typography variant="body2" color="text.secondary" sx={{ ml: 6 }}>
                  Libera o usuário a editar capa, avatar, nome visível e endereço da página em &quot;Perfil&quot;. Desligado, a página pública sai do ar.
                </Typography>
                {siteUrl && form.site_enabled && (
                  <Button size="small" href={siteUrl} target="_blank" rel="noopener" sx={{ ml: 5, mt: 0.5 }} startIcon={<Iconify icon="eva:external-link-fill" />}>
                    {siteUrl}
                  </Button>
                )}
              </div>

              <Stack direction="row" justifyContent="flex-end" spacing={1}>
                <Button onClick={() => navigate(paths.users.root)}>{isNew ? 'Cancelar' : 'Fechar'}</Button>
                <LoadingButton type="submit" variant="contained" loading={saving}>Salvar</LoadingButton>
              </Stack>
            </Stack>
          </Card>

          {userId && form.role === 'client' && (
            <Card sx={{ p: 3 }}>
              <CompanyLinks userId={userId} />
            </Card>
          )}
        </Stack>
      </DashboardContent>
    </>
  );
}
