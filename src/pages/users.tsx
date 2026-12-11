import { toast } from 'sonner';
import { Helmet } from 'react-helmet-async';
import { useState, useEffect, useCallback } from 'react';

import Tab from '@mui/material/Tab';
import Box from '@mui/material/Box';
import Tabs from '@mui/material/Tabs';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import Switch from '@mui/material/Switch';
import Divider from '@mui/material/Divider';
import TableRow from '@mui/material/TableRow';
import MenuItem from '@mui/material/MenuItem';
import TableHead from '@mui/material/TableHead';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Autocomplete from '@mui/material/Autocomplete';
import LoadingButton from '@mui/lab/LoadingButton';
import DialogTitle from '@mui/material/DialogTitle';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import FormControlLabel from '@mui/material/FormControlLabel';

import { api } from 'src/api';
import { CONFIG } from 'src/config-global';

import { Iconify } from 'src/components/iconify';
import { DashboardContent } from 'src/layouts/dashboard';

// ----------------------------------------------------------------------

type Role = 'admin' | 'client';
type AdminUser = {
  id: number; name: string; email: string; role: Role; active: boolean; max_photos: number; created_at: string; last_login_at: string | null;
};
type Form = { id?: number; name: string; email: string; password: string; role: Role; active: boolean; max_photos: number };
type Co = { id: number; name: string; city_name?: string; uf?: string };

const EMPTY: Form = { name: '', email: '', password: '', role: 'client', active: true, max_photos: 5 };
const ROLE_LABEL: Record<Role, string> = { admin: 'Equipe (admin)', client: 'Cliente' };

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

export default function UsersPage() {
  const [rows, setRows] = useState<AdminUser[]>([]);
  const [form, setForm] = useState<Form | null>(null);
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState<Role>('client');
  const [status, setStatus] = useState<'all' | 'active' | 'inactive'>('all');
  const [access, setAccess] = useState<'all' | 'with' | 'without'>('all');
  const [q, setQ] = useState('');

  const load = useCallback(() => {
    api<AdminUser[]>('/users').then(setRows).catch((e) => toast.error((e as Error).message));
  }, []);

  useEffect(load, [load]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    try {
      if (form.id) {
        await api(`/users/${form.id}`, {
          method: 'PATCH',
          body: { name: form.name, email: form.email, role: form.role, active: form.active, max_photos: Number(form.max_photos) || 5, ...(form.password ? { password: form.password } : {}) },
        });
        toast.success('Usuário salvo.');
        setForm(null);
      } else {
        const r = await api<AdminUser & { invited?: boolean }>('/users', {
          method: 'POST',
          body: { name: form.name, email: form.email, role: form.role, max_photos: Number(form.max_photos) || 5, ...(form.password ? { password: form.password } : {}) },
        });
        toast.success(r.invited ? 'Cliente criado. Enviamos um e-mail para ele criar a senha.' : 'Usuário criado.');
        // Cliente novo: continua aberto para vincular as empresas.
        if (r.role === 'client') setForm({ ...form, id: r.id, password: '' });
        else setForm(null);
      }
      load();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  const count = (r: Role) => rows.filter((u) => u.role === r).length;
  const visible = rows.filter((u) => {
    if (u.role !== tab) return false;
    if (status === 'active' && !u.active) return false;
    if (status === 'inactive' && u.active) return false;
    // Com acesso = ativo e já entrou ao menos uma vez. Sem acesso = nunca entrou (convite pendente) ou desativado.
    const hasAccess = u.active && !!u.last_login_at;
    if (access === 'with' && !hasAccess) return false;
    if (access === 'without' && hasAccess) return false;
    const term = q.trim().toLowerCase();
    return !term || u.name.toLowerCase().includes(term) || u.email.toLowerCase().includes(term);
  });

  const isNew = !form?.id;
  const passwordRequired = isNew && form?.role === 'admin';

  return (
    <>
      <Helmet><title>Usuários | {CONFIG.site.name}</title></Helmet>
      <DashboardContent>
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 3 }}>
        <Typography variant="h4">Clientes e usuários</Typography>
        <Button variant="contained" startIcon={<Iconify icon="mingcute:add-line" />} onClick={() => setForm({ ...EMPTY, role: tab })}>
          {tab === 'client' ? 'Novo cliente' : 'Novo usuário'}
        </Button>
      </Stack>

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }}>
        <Tab value="client" label={`Clientes (${count('client')})`} />
        <Tab value="admin" label={`Equipe (${count('admin')})`} />
      </Tabs>

      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ mb: 2 }}>
        <TextField size="small" label="Buscar por nome ou e-mail" value={q} onChange={(e) => setQ(e.target.value)} sx={{ minWidth: 280 }} />
        <TextField select size="small" label="Status" value={status} onChange={(e) => setStatus(e.target.value as typeof status)} sx={{ minWidth: 160 }}>
          <MenuItem value="all">Ativos e inativos</MenuItem>
          <MenuItem value="active">Somente ativos</MenuItem>
          <MenuItem value="inactive">Somente inativos</MenuItem>
        </TextField>
        <TextField select size="small" label="Acesso" value={access} onChange={(e) => setAccess(e.target.value as typeof access)} sx={{ minWidth: 200 }}>
          <MenuItem value="all">Com e sem acesso</MenuItem>
          <MenuItem value="with">Com acesso (já entrou)</MenuItem>
          <MenuItem value="without">Sem acesso (nunca entrou)</MenuItem>
        </TextField>
      </Stack>

      <Card>
        <Box sx={{ overflowX: 'auto' }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Nome</TableCell>
                <TableCell>E-mail</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Acesso</TableCell>
                <TableCell>Último acesso</TableCell>
                <TableCell>Criado em</TableCell>
                <TableCell align="right" />
              </TableRow>
            </TableHead>
            <TableBody>
              {visible.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 5, color: 'text.secondary' }}>
                    Nenhum {tab === 'client' ? 'cliente' : 'usuário'} encontrado com esses filtros.
                  </TableCell>
                </TableRow>
              )}
              {visible.map((u) => (
                <TableRow key={u.id} hover>
                  <TableCell>{u.name}</TableCell>
                  <TableCell>{u.email}</TableCell>
                  <TableCell>
                    <Chip size="small" label={u.active ? 'Ativo' : 'Inativo'} color={u.active ? 'success' : 'default'} />
                  </TableCell>
                  <TableCell>
                    {u.active && u.last_login_at ? (
                      <Chip size="small" variant="outlined" color="primary" label="Com acesso" />
                    ) : (
                      <Chip size="small" variant="outlined" color="warning" label={u.active ? 'Sem acesso (convite pendente)' : 'Sem acesso'} />
                    )}
                  </TableCell>
                  <TableCell>{u.last_login_at ? new Date(u.last_login_at).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '—'}</TableCell>
                  <TableCell>{new Date(u.created_at).toLocaleDateString('pt-BR')}</TableCell>
                  <TableCell align="right">
                    <Button size="small" onClick={() => setForm({ id: u.id, name: u.name, email: u.email, password: '', role: u.role, active: u.active, max_photos: u.max_photos ?? 5 })}>
                      Editar
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      </Card>

      <Dialog open={!!form} onClose={() => setForm(null)} fullWidth maxWidth="sm">
        {form && (
          <form onSubmit={save}>
            <DialogTitle>{form.id ? 'Editar usuário' : 'Novo usuário'}</DialogTitle>
            <DialogContent>
              <Stack spacing={2.5} sx={{ pt: 1 }}>
                <TextField
                  select fullWidth label="Perfil" value={form.role}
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
                  label={form.id ? 'Nova senha (opcional)' : 'Senha'}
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
                {form.id && (
                  <FormControlLabel
                    control={<Switch checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />}
                    label="Ativo (acesso liberado)"
                  />
                )}
                {form.id && form.role === 'client' && (
                  <>
                    <Divider />
                    <CompanyLinks userId={form.id} />
                  </>
                )}
              </Stack>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setForm(null)}>{form.id ? 'Fechar' : 'Cancelar'}</Button>
              <LoadingButton type="submit" variant="contained" loading={saving}>Salvar</LoadingButton>
            </DialogActions>
          </form>
        )}
      </Dialog>
      </DashboardContent>
    </>
  );
}
