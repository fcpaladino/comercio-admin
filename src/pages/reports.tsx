import { toast } from 'sonner';
import { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet-async';

import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Card from '@mui/material/Card';
import Tabs from '@mui/material/Tabs';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import TableHead from '@mui/material/TableHead';
import TableCell from '@mui/material/TableCell';
import TableBody from '@mui/material/TableBody';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';

import { api } from 'src/api';
import { useAuthContext } from 'src/auth/auth-context';
import { DashboardContent } from 'src/layouts/dashboard';

import { Scrollbar } from 'src/components/scrollbar';

// ----------------------------------------------------------------------

type By = 'property' | 'client' | 'company' | 'day' | 'region';
type Row = Record<string, any>;
type Report = {
  by: By; from: string; to: string; rows: Row[]; totals: Record<string, number>;
  site: { visitors: number; sessions: number; new_visitors: number; page_views: number; searches: number } | null;
  lastAggregate: string | null; rawRetentionDays: number;
  queue?: { enabled: boolean; ingest?: Record<string, number>; reports?: Record<string, number> };
};

const fmt = (n: number) => new Intl.NumberFormat('pt-BR').format(n || 0);
const COLS: [string, string][] = [
  ['views', 'Visualizações'], ['visitors', 'Visitantes'], ['new_visitors', 'Novos'], ['sessions', 'Sessões'],
  ['phone', 'Telefone'], ['whatsapp', 'WhatsApp'], ['email', 'E-mail'], ['map', 'Mapa/Rota'], ['website', 'Site'], ['gallery', 'Fotos'], ['nearby', 'Próximos'],
];

function Kpi({ label, value, hint }: { label: string; value: number; hint?: string }) {
  return (
    <Card sx={{ p: 2.5 }}>
      <Typography variant="body2" color="text.secondary">{label}</Typography>
      <Typography variant="h4">{fmt(value)}</Typography>
      {hint && <Typography variant="caption" color="text.secondary">{hint}</Typography>}
    </Card>
  );
}

export default function ReportsPage() {
  const { isStaff } = useAuthContext();
  const [by, setBy] = useState<By>('property');
  const [days, setDays] = useState(30);
  const [q, setQ] = useState('');
  const [data, setData] = useState<Report | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    setError('');
    const qs = new URLSearchParams({ by, days: String(days), ...(q.trim() ? { q: q.trim() } : {}) });
    api<Report>(`/my/reports?${qs}`).then(setData).catch((e) => setError(e.message));
  }, [by, days, q]);

  useEffect(() => { const t = setTimeout(load, q ? 350 : 0); return () => clearTimeout(t); }, [load, q]);

  async function reprocess() {
    setBusy(true);
    try {
      await api('/reports/reprocess', { method: 'POST', body: { days: Math.min(days, 90) } });
      toast.success('Reprocessamento enviado para a fila.');
      setTimeout(load, 2500);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const nameHead = { property: 'Imóvel', client: 'Cliente', company: 'Empresa', day: 'Dia', region: 'Cidade / UF' }[by];
  const cols = by === 'region' ? COLS.filter(([k]) => ['views', 'visitors', 'phone', 'whatsapp', 'email'].includes(k)) : COLS;

  return (
    <>
      <Helmet><title>Relatórios de acesso</title></Helmet>
      <DashboardContent maxWidth={false}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 3 }} flexWrap="wrap" useFlexGap spacing={2}>
          <Box>
            <Typography variant="h4">Relatórios de acesso</Typography>
            <Typography variant="body2" color="text.secondary">
              {isStaff ? 'Visualizações e cliques em telefone, WhatsApp e e-mail, por imóvel, cliente e empresa.' : 'Veja quantas pessoas viram e entraram em contato nos seus anúncios.'}
            </Typography>
          </Box>
          {isStaff && <Button variant="outlined" onClick={reprocess} disabled={busy}>Reprocessar período</Button>}
        </Stack>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        {data?.site && (
          <Box sx={{ display: 'grid', gap: 2, mb: 3, gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(5, 1fr)' } }}>
            <Kpi label="Visitantes do site" value={data.site.visitors} hint="soma dos visitantes únicos por dia" />
            <Kpi label="Sessões" value={data.site.sessions} />
            <Kpi label="Visitantes novos" value={data.site.new_visitors} hint="1ª visita neste navegador" />
            <Kpi label="Páginas vistas" value={data.site.page_views} />
            <Kpi label="Pesquisas" value={data.site.searches} />
          </Box>
        )}

        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ mb: 2 }} alignItems={{ md: 'center' }}>
          <Tabs value={by} onChange={(_, v) => setBy(v)} sx={{ flexGrow: 1 }}>
            <Tab value="property" label="Por imóvel" />
            {isStaff && <Tab value="client" label="Por cliente" />}
            <Tab value="company" label="Por empresa" />
            <Tab value="region" label="Por região" />
            <Tab value="day" label="Dia a dia" />
          </Tabs>
          {by !== 'day' && by !== 'region' && <TextField size="small" label="Buscar" value={q} onChange={(e) => setQ(e.target.value)} sx={{ minWidth: 220 }} />}
          <TextField select size="small" label="Período" value={days} onChange={(e) => setDays(Number(e.target.value))} sx={{ minWidth: 160 }}>
            {[[7, 'Últimos 7 dias'], [30, 'Últimos 30 dias'], [90, 'Últimos 90 dias'], [365, 'Último ano']].map(([v, l]) => (
              <MenuItem key={v} value={v}>{l}</MenuItem>
            ))}
          </TextField>
        </Stack>

        <Card>
          {!data && !error && <LinearProgress />}
          <Scrollbar>
            <Table size="small" sx={{ minWidth: 1000 }}>
              <TableHead>
                <TableRow>
                  <TableCell>{nameHead}</TableCell>
                  {by === 'property' && <TableCell>Cliente</TableCell>}
                  {by === 'company' && <TableCell>Cidade</TableCell>}
                  {cols.map(([k, l]) => <TableCell key={k} align="right">{l}</TableCell>)}
                </TableRow>
              </TableHead>
              <TableBody>
                {data && data.rows.length === 0 && (
                  <TableRow><TableCell colSpan={cols.length + 2} align="center" sx={{ py: 5, color: 'text.secondary' }}>
                    Sem acessos registrados neste período.
                  </TableCell></TableRow>
                )}
                {data?.rows.map((r, i) => (
                  <TableRow key={`${r.id ?? r.name}-${i}`} hover>
                    <TableCell>
                      {by === 'day' ? new Date(`${r.name}T12:00:00`).toLocaleDateString('pt-BR') : r.name}
                      {by === 'client' && <Typography variant="caption" color="text.secondary" display="block">{r.email}</Typography>}
                      {by === 'property' && r.company && <Typography variant="caption" color="text.secondary" display="block">{r.company}</Typography>}
                    </TableCell>
                    {by === 'property' && <TableCell>{r.client}</TableCell>}
                    {by === 'company' && <TableCell>{r.city}</TableCell>}
                    {cols.map(([k]) => <TableCell key={k} align="right">{fmt(r[k])}</TableCell>)}
                  </TableRow>
                ))}
                {data && data.rows.length > 0 && (
                  <TableRow sx={{ '& td': { fontWeight: 700, bgcolor: 'background.neutral' } }}>
                    <TableCell>Total</TableCell>
                    {(by === 'property' || by === 'company') && <TableCell />}
                    {cols.map(([k]) => <TableCell key={k} align="right">{fmt(data.totals[k])}</TableCell>)}
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </Scrollbar>
        </Card>

        {data && (
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2 }}>
            Dados consolidados a cada 10 minutos{data.lastAggregate ? ` (última: ${new Date(data.lastAggregate).toLocaleString('pt-BR')})` : ''}. Visitantes e sessões
            são únicos por dia; a soma do período conta quem voltou em dias diferentes mais de uma vez. Os eventos brutos são guardados por {data.rawRetentionDays} dias.
            {isStaff && data.queue?.enabled && ` Filas: ${fmt(data.queue.ingest?.waiting ?? 0)} eventos aguardando, ${fmt(data.queue.ingest?.failed ?? 0)} falhas.`}
          </Typography>
        )}
      </DashboardContent>
    </>
  );
}
