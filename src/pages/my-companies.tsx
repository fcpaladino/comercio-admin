import { toast } from 'sonner';
import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';

import Tab from '@mui/material/Tab';
import Card from '@mui/material/Card';
import Tabs from '@mui/material/Tabs';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import Grid from '@mui/material/Unstable_Grid2';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import LoadingButton from '@mui/lab/LoadingButton';
import LinearProgress from '@mui/material/LinearProgress';
import FormControlLabel from '@mui/material/FormControlLabel';

import { api } from 'src/api';
import { CONFIG } from 'src/config-global';
import { maskPhone } from 'src/utils/mask';
import { DashboardContent } from 'src/layouts/dashboard';

// ----------------------------------------------------------------------

type Item = { id: number; name: string; city_name: string; uf: string };

const FIELDS: [string, string, number, boolean?][] = [
  ['name', 'Nome', 6],
  ['trade_name', 'Nome fantasia', 6],
  ['phone', 'Telefone', 6],
  ['phone2', 'Telefone 2', 6],
  ['email', 'E-mail', 6],
  ['website', 'Site', 6],
  ['short_type', 'Tipo (ex.: Padaria, Dentista)', 12],
  ['summary', 'Resumo (aparece nas listagens)', 12, true],
  ['description', 'Descrição completa', 12, true],
];

const PHONES = ['phone', 'phone2'];
const KEYS = [...FIELDS.map(([k]) => k), 'show_phone', 'show_email'];

export default function MyCompaniesPage() {
  const [list, setList] = useState<Item[] | null>(null);
  const [current, setCurrent] = useState<number | null>(null);
  const [c, setC] = useState<any>(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api<Item[]>('/my/companies')
      .then((r) => {
        setList(r);
        if (r.length) setCurrent(r[0].id);
      })
      .catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    if (current == null) return;
    setC(null);
    api(`/my/companies/${current}`).then((r: any) => setC({ ...r, phone: maskPhone(r.phone), phone2: maskPhone(r.phone2) })).catch((e) => setError(e.message));
  }, [current]);

  async function save() {
    const body: Record<string, unknown> = {};
    KEYS.forEach((k) => {
      body[k] = c[k] === '' ? null : c[k];
    });
    setSaving(true);
    try {
      await api(`/my/companies/${current}`, { method: 'PATCH', body });
      toast.success('Dados da empresa atualizados.');
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Helmet><title>Minha empresa | {CONFIG.site.name}</title></Helmet>
      <DashboardContent>
      <Typography variant="h4" sx={{ mb: 3 }}>Minha empresa</Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {!list && !error && <LinearProgress />}

      {list && list.length === 0 && (
        <Alert severity="info">
          Nenhuma empresa está vinculada ao seu acesso ainda. Fale com a equipe do Comércio Local para fazer o vínculo.
        </Alert>
      )}

      {list && list.length > 1 && (
        <Tabs value={current} onChange={(_, v) => setCurrent(v)} sx={{ mb: 3 }} variant="scrollable">
          {list.map((i) => <Tab key={i.id} value={i.id} label={i.name} />)}
        </Tabs>
      )}

      {c && (
        <Stack spacing={3}>
          <Card sx={{ p: 3 }}>
            <Typography variant="subtitle1">{c.name}</Typography>
            <Typography variant="body2" color="text.secondary">
              {c.city_name}{c.cnpj ? ` · CNPJ ${c.cnpj}` : ''}{c.legal_name ? ` · ${c.legal_name}` : ''}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              CNPJ e razão social são dados oficiais e só a equipe pode alterar.
            </Typography>
          </Card>

          <Card sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 3 }}>Dados da empresa</Typography>
            <Grid container spacing={2}>
              {FIELDS.map(([k, label, md, multi]) => (
                <Grid xs={12} md={md} key={k}>
                  <TextField
                    fullWidth
                    label={label}
                    value={c[k] ?? ''}
                    onChange={(e) => setC({ ...c, [k]: PHONES.includes(k) ? maskPhone(e.target.value) : e.target.value })}
                    inputProps={PHONES.includes(k) ? { inputMode: 'tel', maxLength: 15 } : undefined}
                    multiline={multi}
                    minRows={multi ? 3 : undefined}
                  />
                </Grid>
              ))}
            </Grid>
          </Card>

          <Card sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 1 }}>Contatos públicos</Typography>
            <Stack>
              <FormControlLabel label="Exibir telefone no site" control={<Switch checked={!!c.show_phone} onChange={(e) => setC({ ...c, show_phone: e.target.checked })} />} />
              <FormControlLabel label="Exibir e-mail no site" control={<Switch checked={!!c.show_email} onChange={(e) => setC({ ...c, show_email: e.target.checked })} />} />
            </Stack>
          </Card>

          <Stack direction="row" justifyContent="flex-end">
            <LoadingButton variant="contained" color="success" loading={saving} onClick={save}>Salvar alterações</LoadingButton>
          </Stack>
        </Stack>
      )}
      </DashboardContent>
    </>
  );
}
