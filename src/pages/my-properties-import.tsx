import { toast } from 'sonner';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';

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
import LoadingButton from '@mui/lab/LoadingButton';
import LinearProgress from '@mui/material/LinearProgress';

import { api } from 'src/api';
import { paths } from 'src/routes/paths';
import { CONFIG } from 'src/config-global';
import { useRouter } from 'src/routes/hooks';
import { useAuthContext } from 'src/auth/auth-context';
import { toCsv, downloadCsv, TEMPLATE_ROW, parseProperties, type ParsedFile } from 'src/utils/property-csv';

import { Iconify } from 'src/components/iconify';
import { DashboardContent } from 'src/layouts/dashboard';

// ----------------------------------------------------------------------

const BATCH = 50;

type Result = { index: number; reference: string | null; result: 'created' | 'updated' | 'error'; error?: string };
type Line = { line: number; reference: string; result: Result['result']; error?: string };

export default function MyPropertiesImportPage() {
  const router = useRouter();
  const { isStaff } = useAuthContext();
  const listPath = isStaff ? paths.properties.root : paths.my.properties;

  const [fileName, setFileName] = useState('');
  const [parsed, setParsed] = useState<ParsedFile | null>(null);
  const [owners, setOwners] = useState<{ id: number; name: string; email: string }[] | null>(null);
  const [search] = useSearchParams();
  const [ownerId, setOwnerId] = useState<number | ''>(Number(search.get('cliente')) || '');
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [report, setReport] = useState<Line[] | null>(null);

  async function onFile(file?: File) {
    if (!file) return;
    setReport(null);
    setFileName(file.name);
    setParsed(parseProperties(await file.text()));
    if (isStaff && !owners) {
      api<any[]>('/users').then((u) => setOwners(u.filter((x) => x.active))).catch(() => setOwners([]));
    }
  }

  const valid = parsed?.rows.filter((r) => r.errors.length === 0) ?? [];
  const invalid = parsed?.rows.filter((r) => r.errors.length > 0) ?? [];

  async function run() {
    if (!valid.length) return;
    setRunning(true);
    setProgress(0);
    const lines: Line[] = invalid.map((r) => ({ line: r.line, reference: r.item.reference || '—', result: 'error', error: r.errors.join('; ') }));
    try {
      for (let i = 0; i < valid.length; i += BATCH) {
        const chunk = valid.slice(i, i + BATCH);
        // eslint-disable-next-line no-await-in-loop
        const res = await api<{ results: Result[] }>('/my/properties/import', {
          method: 'POST',
          body: { items: chunk.map((r) => r.item), ...(ownerId ? { owner_id: ownerId } : {}) },
        });
        res.results.forEach((r) => lines.push({ line: chunk[r.index].line, reference: r.reference || '—', result: r.result, error: r.error }));
        setProgress(Math.round((Math.min(i + BATCH, valid.length) / valid.length) * 100));
      }
      toast.success('Importação concluída.');
    } catch (e) {
      toast.error(`Importação interrompida: ${(e as Error).message}`);
    } finally {
      setReport(lines.sort((a, b) => a.line - b.line));
      setRunning(false);
    }
  }

  const count = (k: Result['result']) => report?.filter((l) => l.result === k).length ?? 0;

  return (
    <>
      <Helmet><title>Importar imóveis | {CONFIG.site.name}</title></Helmet>
      <DashboardContent>
        <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 3 }}>
          <Button color="inherit" startIcon={<Iconify icon="eva:arrow-ios-back-fill" />} onClick={() => router.push(listPath)}>Voltar</Button>
          <Typography variant="h4">Importar imóveis (CSV)</Typography>
        </Stack>

        <Stack spacing={3} sx={{ maxWidth: 960 }}>
          <Card sx={{ p: 3 }}>
            <Stack spacing={2}>
              <Typography variant="body2" color="text.secondary">
                Cada linha cria um imóvel ou, se a <b>referência</b> já existir, atualiza o anúncio. Na atualização só mudam as colunas que estiverem no arquivo;
                as fotos nunca são alteradas (envie pelo anúncio). Comodidades separadas por <b>|</b>. Números aceitam 1.250,50. Cidade e UF são obrigatórias.
              </Typography>
              <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap>
                <Button variant="contained" component="label" startIcon={<Iconify icon="eva:cloud-upload-fill" />}>
                  Escolher arquivo CSV
                  <input hidden type="file" accept=".csv,text/csv" onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ''; }} />
                </Button>
                <Button color="inherit" startIcon={<Iconify icon="eva:download-fill" />} onClick={() => downloadCsv('modelo-imoveis.csv', toCsv([TEMPLATE_ROW]))}>
                  Baixar modelo
                </Button>
                {fileName && <Typography variant="body2" sx={{ alignSelf: 'center' }}>{fileName}</Typography>}
              </Stack>

              {isStaff && parsed && !parsed.fatal && (
                <TextField select size="small" label="Importar para o cliente" value={ownerId} onChange={(e) => setOwnerId(e.target.value === '' ? '' : Number(e.target.value))} sx={{ maxWidth: 420 }}
                  SelectProps={{ displayEmpty: true }} InputLabelProps={{ shrink: true }}>
                  <MenuItem value="">Eu mesmo (usuário logado)</MenuItem>
                  {(owners ?? []).map((u) => <MenuItem key={u.id} value={u.id}>{u.name} — {u.email}</MenuItem>)}
                </TextField>
              )}
            </Stack>
          </Card>

          {parsed?.fatal && <Alert severity="error">{parsed.fatal}</Alert>}
          {parsed && !parsed.fatal && parsed.unknown.length > 0 && (
            <Alert severity="warning">Colunas ignoradas (não reconhecidas): {parsed.unknown.join(', ')}</Alert>
          )}

          {parsed && !parsed.fatal && !report && (
            <Card sx={{ p: 3 }}>
              <Stack spacing={2}>
                <Stack direction="row" spacing={1}>
                  <Chip color="success" variant="outlined" label={`${valid.length} prontos para importar`} />
                  {invalid.length > 0 && <Chip color="error" variant="outlined" label={`${invalid.length} com problema (serão ignorados)`} />}
                </Stack>
                {invalid.length > 0 && (
                  <Box sx={{ maxHeight: 240, overflow: 'auto' }}>
                    {invalid.slice(0, 100).map((r) => (
                      <Typography key={r.line} variant="body2" color="error">Linha {r.line}: {r.errors.join('; ')}</Typography>
                    ))}
                  </Box>
                )}
                {running && <LinearProgress variant="determinate" value={progress} />}
                <Stack direction="row" justifyContent="flex-end">
                  <LoadingButton variant="contained" loading={running} disabled={!valid.length} onClick={run}>
                    Importar {valid.length} {valid.length === 1 ? 'imóvel' : 'imóveis'}
                  </LoadingButton>
                </Stack>
              </Stack>
            </Card>
          )}

          {report && (
            <Card>
              <Stack direction="row" spacing={1} sx={{ p: 3, pb: 2 }}>
                <Chip color="success" label={`${count('created')} criados`} />
                <Chip color="info" label={`${count('updated')} atualizados`} />
                <Chip color={count('error') ? 'error' : 'default'} label={`${count('error')} com erro`} />
              </Stack>
              <Box sx={{ overflowX: 'auto' }}>
                <Table size="small">
                  <TableHead>
                    <TableRow><TableCell>Linha</TableCell><TableCell>Referência</TableCell><TableCell>Resultado</TableCell></TableRow>
                  </TableHead>
                  <TableBody>
                    {report.filter((l) => l.result === 'error').concat(report.filter((l) => l.result !== 'error')).slice(0, 500).map((l) => (
                      <TableRow key={l.line}>
                        <TableCell>{l.line}</TableCell>
                        <TableCell>{l.reference}</TableCell>
                        <TableCell sx={{ color: l.result === 'error' ? 'error.main' : undefined }}>
                          {l.result === 'created' ? 'Criado' : l.result === 'updated' ? 'Atualizado' : l.error}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Box>
              <Stack direction="row" justifyContent="flex-end" sx={{ p: 2 }}>
                <Button variant="contained" onClick={() => router.push(listPath)}>Ver meus imóveis</Button>
              </Stack>
            </Card>
          )}
        </Stack>
      </DashboardContent>
    </>
  );
}
