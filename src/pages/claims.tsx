import { toast } from 'sonner';
import { Helmet } from 'react-helmet-async';
import { useState, useCallback } from 'react';

import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

import { api } from 'src/api';
import { paths } from 'src/routes/paths';
import { CONFIG } from 'src/config-global';

import IdentityCell from 'src/components/admin-list-default/identity-cell';
import AdminListDefault, { type ListFilters } from 'src/components/admin-list-default/admin-list-default';

// ----------------------------------------------------------------------

type Claim = { id: number; company_name: string; name: string; email: string; phone: string | null; message: string | null; kind: string; field: string | null; created_at: string };

export default function ClaimsPage() {
  const [reloadKey, setReloadKey] = useState(0);

  const fetcher = useCallback(async ({ filters }: { page: number; filters: ListFilters }) => {
    const all = await api<Claim[]>('/claims?status=pending');
    const q = String(filters.name?.value || '').toLowerCase();
    const items = q ? all.filter((c) => c.company_name.toLowerCase().includes(q) || c.name.toLowerCase().includes(q)) : all;
    return { items, total: items.length, perPage: Math.max(items.length, 1) };
  }, []);

  async function resolve(id: number, status: 'approved' | 'rejected') {
    try {
      await api(`/claims/${id}`, { method: 'PATCH', body: { status } });
      toast.success(status === 'approved' ? 'Reivindicação aprovada.' : 'Reivindicação rejeitada.');
      setReloadKey((k) => k + 1);
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  const columns = [
    {
      id: 'name',
      label: 'Empresa',
      show: true,
      search: true,
      filterType: 'text',
      fn: (row: Claim) => <IdentityCell name={row.company_name} id={row.id} />,
    },
    {
      id: 'requester',
      label: 'Solicitante',
      show: true,
      filterType: 'text',
      fn: (row: Claim) => (
        <Stack>
          <Typography variant="body2">{row.name}</Typography>
          <Typography variant="caption" color="text.secondary">{row.email}{row.phone ? ` · ${row.phone}` : ''}</Typography>
        </Stack>
      ),
    },
    {
      id: 'kind',
      label: 'Tipo',
      show: true,
      filterType: '',
      fn: (row: Claim) => (
        <Typography variant="body2">
          {row.kind === 'correction' ? 'Correção' : row.kind === 'removal' ? 'Remoção' : 'Reivindicação'}
          {row.field && row.kind === 'correction' ? ` · ${row.field}` : ''}
        </Typography>
      ),
    },
    {
      id: 'message',
      label: 'Mensagem',
      show: true,
      filterType: 'text',
      fn: (row: Claim) => <Typography variant="body2" sx={{ maxWidth: 360 }}>{row.message || '—'}</Typography>,
    },
    {
      id: 'created_at',
      label: 'Data',
      show: true,
      filterType: 'text',
      fn: (row: Claim) => <Typography variant="body2">{new Date(row.created_at).toLocaleString('pt-BR')}</Typography>,
    },
    {
      id: 'decision',
      label: '',
      show: true,
      align: 'right',
      filterType: '',
      fn: (row: Claim) => (
        <Stack direction="row" spacing={1} justifyContent="flex-end">
          <Button size="small" variant="soft" color="success" onClick={() => resolve(row.id, 'approved')}>Aprovar</Button>
          <Button size="small" variant="soft" color="error" onClick={() => resolve(row.id, 'rejected')}>Rejeitar</Button>
        </Stack>
      ),
    },
  ];

  return (
    <>
      <Helmet><title>Reivindicações | {CONFIG.site.name}</title></Helmet>

      <AdminListDefault
        title="Reivindicações"
        heading="Reivindicações pendentes"
        breadcrumb={[{ name: 'Diretório', href: paths.dashboard.root }, { name: 'Reivindicações' }]}
        columns={columns}
        fetcher={fetcher}
        reloadKey={reloadKey}
      />
    </>
  );
}
