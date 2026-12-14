import { toast } from 'sonner';
import { Helmet } from 'react-helmet-async';
import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

import Tab from '@mui/material/Tab';
import Box from '@mui/material/Box';
import Tabs from '@mui/material/Tabs';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import Button from '@mui/material/Button';
import TableRow from '@mui/material/TableRow';
import MenuItem from '@mui/material/MenuItem';
import TableHead from '@mui/material/TableHead';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import { paths } from 'src/routes/paths';

import { api } from 'src/api';
import { CONFIG } from 'src/config-global';

import { Iconify } from 'src/components/iconify';
import { DashboardContent } from 'src/layouts/dashboard';

// ----------------------------------------------------------------------

type Role = 'admin' | 'client';
type AdminUser = {
  id: number; name: string; email: string; role: Role; active: boolean; max_photos: number; created_at: string; last_login_at: string | null; site_enabled: boolean;
};

export default function UsersPage() {
  const [rows, setRows] = useState<AdminUser[]>([]);
  const navigate = useNavigate();
  const [tab, setTab] = useState<Role>('client');
  const [status, setStatus] = useState<'all' | 'active' | 'inactive'>('all');
  const [access, setAccess] = useState<'all' | 'with' | 'without'>('all');
  const [q, setQ] = useState('');

  const load = useCallback(() => {
    api<AdminUser[]>('/users').then(setRows).catch((e) => toast.error((e as Error).message));
  }, []);

  useEffect(load, [load]);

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

  return (
    <>
      <Helmet><title>Usuários | {CONFIG.site.name}</title></Helmet>
      <DashboardContent>
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 3 }}>
        <Typography variant="h4">Clientes e usuários</Typography>
        <Button variant="contained" startIcon={<Iconify icon="mingcute:add-line" />} onClick={() => navigate(`${paths.users.new}?perfil=${tab}`)}>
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
                <TableCell>Mini site</TableCell>
                <TableCell>Último acesso</TableCell>
                <TableCell>Criado em</TableCell>
                <TableCell align="right" />
              </TableRow>
            </TableHead>
            <TableBody>
              {visible.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 5, color: 'text.secondary' }}>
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
                  <TableCell>{u.site_enabled ? <Chip size="small" variant="outlined" color="success" label="Liberado" /> : '—'}</TableCell>
                  <TableCell>{u.last_login_at ? new Date(u.last_login_at).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '—'}</TableCell>
                  <TableCell>{new Date(u.created_at).toLocaleDateString('pt-BR')}</TableCell>
                  <TableCell align="right">
                    <Button size="small" onClick={() => navigate(paths.users.edit(u.id))}>
                      Editar
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      </Card>

      </DashboardContent>
    </>
  );
}
