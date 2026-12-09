import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableRow from '@mui/material/TableRow';
import TableHead from '@mui/material/TableHead';
import TableCell from '@mui/material/TableCell';
import TableBody from '@mui/material/TableBody';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';

import { api } from 'src/api';
import { paths } from 'src/routes/paths';
import { CONFIG } from 'src/config-global';
import { DashboardContent } from 'src/layouts/dashboard';

import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

// ----------------------------------------------------------------------

type Row = { name: string; uf: string; total: number; published: number; mei: number; hidden_contacts: number; no_geo: number };
type Stats = { byCity: Row[]; pendingClaims: number };

const fmt = (n: number) => new Intl.NumberFormat('pt-BR').format(n || 0);

function Kpi({ label, value, icon, color }: { label: string; value: string; icon: string; color: 'primary' | 'secondary' | 'success' | 'warning' }) {
  return (
    <Card sx={{ p: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
      <Box
        sx={{
          width: 56, height: 56, borderRadius: 1.5, display: 'grid', placeItems: 'center',
          color: `${color}.main`, bgcolor: (t) => `${t.vars.palette[color].lighter}`,
        }}
      >
        <Iconify icon={icon} width={30} />
      </Box>
      <Box>
        <Typography variant="body2" color="text.secondary">{label}</Typography>
        <Typography variant="h4">{value}</Typography>
      </Box>
    </Card>
  );
}

export default function DashboardPage() {
  const [data, setData] = useState<Stats | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api<Stats>('/stats').then(setData).catch((e) => setError(e.message));
  }, []);

  const sum = (k: keyof Row) => (data?.byCity || []).reduce((a, r) => a + Number(r[k] || 0), 0);

  return (
    <>
      <Helmet><title>Painel | {CONFIG.site.name}</title></Helmet>

      <DashboardContent maxWidth={false}>
        <CustomBreadcrumbs
          heading="Painel"
          links={[{ name: 'Home', href: paths.dashboard.root }, { name: 'Painel' }]}
          sx={{ mb: { xs: 3, md: 5 } }}
        />

        {error && <Alert severity="error">{error}</Alert>}
        {!data && !error && <LinearProgress />}

        {data && (
          <Stack spacing={3}>
            <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', lg: 'repeat(4, 1fr)' } }}>
              <Kpi label="Empresas" value={fmt(sum('total'))} icon="solar:shop-2-bold-duotone" color="primary" />
              <Kpi label="Publicadas" value={fmt(sum('published'))} icon="solar:eye-bold-duotone" color="success" />
              <Kpi label="MEI" value={fmt(sum('mei'))} icon="solar:user-id-bold-duotone" color="secondary" />
              <Kpi label="Reivindicações pendentes" value={fmt(data.pendingClaims)} icon="solar:shield-keyhole-bold-duotone" color="warning" />
            </Box>

            <Card>
              <CardHeader title="Empresas por cidade" subheader="Totais, publicação e pendências de cadastro" />
              <Scrollbar>
                <Table size="small" sx={{ minWidth: 720 }}>
                  <TableHead>
                    <TableRow>
                      <TableCell>Cidade</TableCell>
                      <TableCell align="right">Empresas</TableCell>
                      <TableCell align="right">Publicadas</TableCell>
                      <TableCell align="right">MEI</TableCell>
                      <TableCell align="right">Contato oculto</TableCell>
                      <TableCell align="right">Sem coordenadas</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {data.byCity.map((r) => (
                      <TableRow key={r.name} hover>
                        <TableCell>{r.name}-{r.uf}</TableCell>
                        <TableCell align="right">{fmt(r.total)}</TableCell>
                        <TableCell align="right">{fmt(r.published)}</TableCell>
                        <TableCell align="right">{fmt(r.mei)}</TableCell>
                        <TableCell align="right">{fmt(r.hidden_contacts)}</TableCell>
                        <TableCell align="right">{fmt(r.no_geo)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Scrollbar>
            </Card>
          </Stack>
        )}
      </DashboardContent>
    </>
  );
}
