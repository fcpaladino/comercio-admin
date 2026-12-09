import { toast } from 'sonner';
import { Helmet } from 'react-helmet-async';
import { useState, useEffect } from 'react';

import Card from '@mui/material/Card';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Switch from '@mui/material/Switch';
import Grid from '@mui/material/Unstable_Grid2';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import LoadingButton from '@mui/lab/LoadingButton';
import LinearProgress from '@mui/material/LinearProgress';
import FormControlLabel from '@mui/material/FormControlLabel';

import { api } from 'src/api';
import { paths } from 'src/routes/paths';
import { CONFIG } from 'src/config-global';
import { useRouter, useParams } from 'src/routes/hooks';
import { DashboardContent } from 'src/layouts/dashboard';

import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

// ----------------------------------------------------------------------

const TEXT = ['name', 'trade_name', 'legal_name', 'phone', 'phone2', 'email', 'website', 'short_type', 'seo_title', 'seo_description', 'summary', 'description'] as const;

const FLAGS: [string, string][] = [
  ['published', 'Publicada'], ['show_phone', 'Exibir telefone'], ['show_email', 'Exibir e-mail'],
  ['show_legal_name', 'Exibir razão social'], ['show_cnpj', 'Exibir CNPJ'], ['show_address', 'Exibir endereço'],
  ['indexable', 'Indexável no Google'], ['claimed', 'Reivindicada'], ['featured', 'Em destaque na home'],
];

const LABEL: Record<string, string> = {
  name: 'Nome', trade_name: 'Nome fantasia', legal_name: 'Razão social', phone: 'Telefone', phone2: 'Telefone 2', email: 'E-mail',
  website: 'Site', short_type: 'Tipo', seo_title: 'Título SEO', seo_description: 'Descrição SEO', summary: 'Resumo', description: 'Descrição',
};

const MULTILINE = new Set(['description', 'summary', 'seo_description']);
const SEO = ['seo_title', 'seo_description'];
const CONTENT = ['summary', 'description'];

export default function CompanyEditPage() {
  const { id } = useParams();
  const router = useRouter();
  const [c, setC] = useState<any>(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api(`/companies/${id}`).then(setC).catch((e) => setError(e.message));
  }, [id]);

  async function save() {
    const body: Record<string, unknown> = {};
    TEXT.forEach((k) => { body[k] = c[k] === '' ? null : c[k]; });
    FLAGS.forEach(([k]) => { body[k] = c[k]; });
    body.featured_order = c.featured_order === '' || c.featured_order == null ? null : Number(c.featured_order);
    body.featured_start_at = c.featured_start_at || null;
    body.featured_end_at = c.featured_end_at || null;
    setSaving(true);
    try {
      await api(`/companies/${id}`, { method: 'PATCH', body });
      toast.success('Atualizado com sucesso!');
      router.push(paths.company.list);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  const field = (k: string, md = 6) => (
    <Grid xs={12} md={md} key={k}>
      <TextField
        fullWidth
        label={LABEL[k]}
        value={c[k] ?? ''}
        onChange={(e) => setC({ ...c, [k]: e.target.value })}
        multiline={MULTILINE.has(k)}
        minRows={MULTILINE.has(k) ? 4 : undefined}
      />
    </Grid>
  );

  return (
    <>
      <Helmet><title>Editar empresa | {CONFIG.site.name}</title></Helmet>

      <DashboardContent>
        <CustomBreadcrumbs
          heading="Editar empresa"
          links={[
            { name: 'Diretório', href: paths.dashboard.root },
            { name: 'Empresas', href: paths.company.list },
            { name: c?.name || 'Editar' },
          ]}
          sx={{ mb: { xs: 3, md: 5 } }}
        />

        {error && <Alert severity="error">{error}</Alert>}
        {!c && !error && <LinearProgress />}

        {c && (
          <Stack spacing={{ xs: 3, md: 3 }}>
            <Card sx={{ p: 3 }}>
              <Typography variant="subtitle1">{c.name}</Typography>
              <Typography variant="body2" color="text.secondary">
                {c.city_name} · CNPJ: {c.cnpj || '—'} · Origem: {c.origin} · MEI: {c.is_mei ? 'sim' : 'não'}
                {c.presence ? ` · Presença digital: ${c.presence.score}/${c.presence.score_max}` : ''}
              </Typography>
            </Card>

            <Card sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ mb: 2 }}>Visibilidade</Typography>
              <Grid container spacing={1}>
                {FLAGS.map(([k, label]) => (
                  <Grid xs={12} sm={6} md={3} key={k}>
                    <FormControlLabel
                      label={label}
                      control={<Switch checked={!!c[k]} onChange={(e) => setC({ ...c, [k]: e.target.checked })} />}
                    />
                  </Grid>
                ))}
              </Grid>
              {c.featured && (
                <Grid container spacing={2} sx={{ mt: 1 }}>
                  <Grid xs={12} md={4}>
                    <TextField fullWidth type="number" label="Ordem do destaque (menor aparece primeiro)" value={c.featured_order ?? ''} onChange={(e) => setC({ ...c, featured_order: e.target.value })} />
                  </Grid>
                  {(['featured_start_at', 'featured_end_at'] as const).map((k) => (
                    <Grid xs={12} md={4} key={k}>
                      <TextField
                        fullWidth type="date" InputLabelProps={{ shrink: true }}
                        label={k === 'featured_start_at' ? 'Destaque a partir de' : 'Destaque até'}
                        value={c[k] ? String(c[k]).slice(0, 10) : ''}
                        onChange={(e) => setC({ ...c, [k]: e.target.value || null })}
                      />
                    </Grid>
                  ))}
                </Grid>
              )}
            </Card>

            <Card sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ mb: 3 }}>Dados da empresa</Typography>
              <Grid container spacing={2}>
                {TEXT.filter((k) => !SEO.includes(k) && !CONTENT.includes(k)).map((k) => field(k))}
              </Grid>
            </Card>

            <Card sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ mb: 3 }}>Conteúdo</Typography>
              <Grid container spacing={2}>{CONTENT.map((k) => field(k, 12))}</Grid>
            </Card>

            <Card sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ mb: 3 }}>SEO</Typography>
              <Grid container spacing={2}>{SEO.map((k) => field(k, 12))}</Grid>
            </Card>

            <Stack justifyContent="space-between" direction="row">
              <Button variant="soft" color="error" onClick={() => router.push(paths.company.list)}>
                Cancelar
              </Button>
              <LoadingButton variant="contained" color="success" loading={saving} onClick={save}>
                Atualizar
              </LoadingButton>
            </Stack>
          </Stack>
        )}
      </DashboardContent>
    </>
  );
}
