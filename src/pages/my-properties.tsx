import { toast } from 'sonner';
import { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet-async';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import Button from '@mui/material/Button';
import Select from '@mui/material/Select';
import TableRow from '@mui/material/TableRow';
import MenuItem from '@mui/material/MenuItem';
import TableHead from '@mui/material/TableHead';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';

import { api } from 'src/api';
import { paths } from 'src/routes/paths';
import { CONFIG } from 'src/config-global';
import { useRouter } from 'src/routes/hooks';
import { toCsv, downloadCsv } from 'src/utils/property-csv';

import { Iconify } from 'src/components/iconify';
import { DashboardContent } from 'src/layouts/dashboard';

// ----------------------------------------------------------------------

export const STATUS_LABEL: Record<string, string> = { active: 'Ativo', paused: 'Pausado', closed: 'Vendido/Alugado', blocked: 'Suspenso' };
export const STATUS_COLOR: Record<string, 'success' | 'warning' | 'default' | 'error'> = { active: 'success', paused: 'warning', closed: 'default', blocked: 'error' };
export const brl = (v: number | string | null) =>
  v == null ? '—' : new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(Number(v));

type Property = {
  id: number; reference: string | null; title: string; purpose: string; type: string; price: string | null; status: string; views: number;
  city_name: string | null; uf: string | null; photos: string[]; [k: string]: any;
};

export default function MyPropertiesPage() {
  const router = useRouter();
  const [rows, setRows] = useState<Property[] | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    api<Property[]>('/my/properties').then(setRows).catch((e) => setError(e.message));
  }, []);

  useEffect(load, [load]);

  async function setStatus(id: number, status: string) {
    try {
      await api(`/my/properties/${id}/status`, { method: 'PATCH', body: { status } });
      load();
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  async function remove(p: Property) {
    if (!window.confirm(`Excluir o anúncio "${p.title}"? Esta ação não pode ser desfeita.`)) return;
    try {
      await api(`/my/properties/${p.id}`, { method: 'DELETE' });
      toast.success('Anúncio excluído.');
      load();
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  return (
    <>
      <Helmet><title>Meus imóveis | {CONFIG.site.name}</title></Helmet>
      <DashboardContent>
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 3 }}>
        <Typography variant="h4">Meus imóveis</Typography>
        <Stack direction="row" spacing={1}>
          <Button color="inherit" startIcon={<Iconify icon="eva:download-fill" />} disabled={!rows?.length} onClick={() => downloadCsv(`imoveis-${new Date().toISOString().slice(0, 10)}.csv`, toCsv(rows ?? []))}>
            Exportar CSV
          </Button>
          <Button color="inherit" startIcon={<Iconify icon="eva:cloud-upload-fill" />} onClick={() => router.push(paths.my.propertyImport)}>
            Importar CSV
          </Button>
          <Button variant="contained" startIcon={<Iconify icon="mingcute:add-line" />} onClick={() => router.push(paths.my.propertyNew)}>
            Anunciar imóvel
          </Button>
        </Stack>
      </Stack>

      {error && <Alert severity="error">{error}</Alert>}
      {!rows && !error && <LinearProgress />}

      {rows && rows.length === 0 && (
        <Card sx={{ p: 5, textAlign: 'center' }}>
          <Typography variant="h6">Você ainda não anunciou nenhum imóvel</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 3 }}>
            Cadastre o primeiro e ele aparece no site assim que for salvo.
          </Typography>
          <Button variant="contained" onClick={() => router.push(paths.my.propertyNew)}>Anunciar imóvel</Button>
        </Card>
      )}

      {rows && rows.length > 0 && (
        <Card>
          <Box sx={{ overflowX: 'auto' }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Imóvel</TableCell>
                  <TableCell>Tipo</TableCell>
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
                      <Stack direction="row" spacing={2} alignItems="center">
                        <Box
                          component="img"
                          src={p.photos?.[0] || ''}
                          alt=""
                          sx={{ width: 64, height: 48, borderRadius: 1, objectFit: 'cover', bgcolor: 'action.hover' }}
                        />
                        <Box>
                          <Typography variant="subtitle2">{p.title}</Typography>
                          <Typography variant="caption" color="text.secondary">{[p.reference && `Ref. ${p.reference}`, p.city_name && `${p.city_name}/${p.uf}`].filter(Boolean).join(' · ')}</Typography>
                        </Box>
                      </Stack>
                    </TableCell>
                    <TableCell sx={{ textTransform: 'capitalize' }}>{p.type} · {p.purpose}</TableCell>
                    <TableCell>{brl(p.price)}</TableCell>
                    <TableCell>{p.views}</TableCell>
                    <TableCell>
                      {p.status === 'blocked' ? (
                        <Chip size="small" color="error" label={STATUS_LABEL.blocked} />
                      ) : (
                        <Select size="small" value={p.status} onChange={(e) => setStatus(p.id, e.target.value)} sx={{ minWidth: 150 }}>
                          {['active', 'paused', 'closed'].map((s) => <MenuItem key={s} value={s}>{STATUS_LABEL[s]}</MenuItem>)}
                        </Select>
                      )}
                    </TableCell>
                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                      <Button size="small" onClick={() => router.push(paths.my.propertyEdit(p.id))}>Editar</Button>
                      <Button size="small" color="error" onClick={() => remove(p)}>Excluir</Button>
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
