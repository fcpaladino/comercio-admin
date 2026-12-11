import { toast } from 'sonner';
import { Helmet } from 'react-helmet-async';
import { useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Alert from '@mui/material/Alert';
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
import LinearProgress from '@mui/material/LinearProgress';

import { api } from 'src/api';
import { CONFIG } from 'src/config-global';
import { useRouter } from 'src/routes/hooks';
import { paths } from 'src/routes/paths';
import { DashboardContent } from 'src/layouts/dashboard';

import { Iconify } from 'src/components/iconify';

import { brl, STATUS_LABEL, STATUS_COLOR } from './my-properties';

// ----------------------------------------------------------------------

type Row = {
  id: number; title: string; purpose: string; type: string; price: string | null; status: string; views: number;
  city_name: string | null; owner_name: string; owner_email: string;
};

export default function PropertiesPage() {
  const router = useRouter();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(() => {
    const qs = new URLSearchParams();
    if (q) qs.set('q', q);
    if (status) qs.set('status', status);
    api<Row[]>(`/properties?${qs}`).then(setRows).catch((e) => setError(e.message));
  }, [q, status]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  async function change(id: number, next: string) {
    try {
      await api(`/properties/${id}/status`, { method: 'PATCH', body: { status: next } });
      toast.success(next === 'blocked' ? 'Anúncio suspenso.' : 'Situação atualizada.');
      load();
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  return (
    <>
      <Helmet><title>Imóveis | {CONFIG.site.name}</title></Helmet>
      <DashboardContent>
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 3 }}>
        <Typography variant="h4">Imóveis anunciados</Typography>
        <Button variant="contained" startIcon={<Iconify icon="mingcute:add-line" />} onClick={() => router.push(paths.properties.new)}>
          Cadastrar imóvel
        </Button>
      </Stack>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 3 }}>
        <TextField size="small" label="Buscar por título ou e-mail do cliente" value={q} onChange={(e) => setQ(e.target.value)} sx={{ minWidth: 300 }} />
        <TextField select size="small" label="Situação" value={status} onChange={(e) => setStatus(e.target.value)} sx={{ minWidth: 180 }}>
          <MenuItem value="">Todas</MenuItem>
          {Object.entries(STATUS_LABEL).map(([k, v]) => <MenuItem key={k} value={k}>{v}</MenuItem>)}
        </TextField>
      </Stack>

      {error && <Alert severity="error">{error}</Alert>}
      {!rows && !error && <LinearProgress />}
      {rows && rows.length === 0 && <Alert severity="info">Nenhum imóvel encontrado.</Alert>}

      {rows && rows.length > 0 && (
        <Card>
          <Box sx={{ overflowX: 'auto' }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Imóvel</TableCell>
                  <TableCell>Cliente</TableCell>
                  <TableCell>Preço</TableCell>
                  <TableCell>Visitas</TableCell>
                  <TableCell>Situação</TableCell>
                  <TableCell align="right" />
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map((p) => (
                  <TableRow key={p.id} hover>
                    <TableCell>
                      <Typography variant="subtitle2">{p.title}</Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'capitalize' }}>
                        {p.type} · {p.purpose}{p.city_name ? ` · ${p.city_name}` : ''}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{p.owner_name}</Typography>
                      <Typography variant="caption" color="text.secondary">{p.owner_email}</Typography>
                    </TableCell>
                    <TableCell>{brl(p.price)}</TableCell>
                    <TableCell>{p.views}</TableCell>
                    <TableCell><Chip size="small" color={STATUS_COLOR[p.status]} label={STATUS_LABEL[p.status]} /></TableCell>
                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                      <Button size="small" onClick={() => router.push(paths.properties.edit(p.id))}>Editar</Button>
                      {p.status === 'blocked' ? (
                        <Button size="small" onClick={() => change(p.id, 'active')}>Reativar</Button>
                      ) : (
                        <Button size="small" color="error" onClick={() => window.confirm('Suspender este anúncio? Ele sai do site e o cliente não consegue reativar.') && change(p.id, 'blocked')}>
                          Suspender
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
        </Card>
      )}
      </DashboardContent>
    </>
  );
}
