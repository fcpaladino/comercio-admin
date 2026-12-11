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

const DAYS: [string, string][] = [['mon', 'Segunda'], ['tue', 'Terça'], ['wed', 'Quarta'], ['thu', 'Quinta'], ['fri', 'Sexta'], ['sat', 'Sábado'], ['sun', 'Domingo']];
type Hours = Record<string, [string, string][]>;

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
    body.opening_hours = c.opening_hours && Object.values(c.opening_hours as Hours).some((l) => l?.length) ? c.opening_hours : null;
    body.place_id = (c.place_id || '').trim() || null;
    body.google_rating = c.google_rating === '' || c.google_rating == null ? null : Number(String(c.google_rating).replace(',', '.'));
    body.google_reviews = c.google_reviews === '' || c.google_reviews == null ? null : Number(c.google_reviews);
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

  const [places, setPlaces] = useState<any[] | null>(null);
  const [placeQuery, setPlaceQuery] = useState('');
  const [searching, setSearching] = useState(false);

  async function searchPlace() {
    setSearching(true);
    try {
      setPlaces(await api<any[]>(`/companies/${id}/places${placeQuery.trim() ? `?q=${encodeURIComponent(placeQuery.trim())}` : ''}`));
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSearching(false);
    }
  }

  const hours: Hours = c?.opening_hours || {};
  const setDay = (d: string, list: [string, string][]) => setC({ ...c, opening_hours: { ...hours, [d]: list } });
  const copyMonday = () => setC({ ...c, opening_hours: DAYS.reduce((a, [d]) => ({ ...a, [d]: d === 'sat' || d === 'sun' ? hours[d] || [] : hours.mon || [] }), {}) });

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
              <Typography variant="h6" sx={{ mb: 0.5 }}>Google (avaliações)</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Com o Place ID, o site mostra o botão &quot;Avaliar no Google&quot;. Sem ele, o botão não aparece. A busca é gratuita e traz só o ID: use &quot;Conferir no Maps&quot; para ver se é o local certo.
              </Typography>
              <Grid container spacing={2}>
                <Grid xs={12} md={6}>
                  <TextField fullWidth label="Place ID" value={c.place_id ?? ''} onChange={(e) => setC({ ...c, place_id: e.target.value })} placeholder="ChIJ..." />
                </Grid>
                <Grid xs={6} md={3}>
                  <TextField fullWidth label="Nota" value={c.google_rating ?? ''} onChange={(e) => setC({ ...c, google_rating: e.target.value })} />
                </Grid>
                <Grid xs={6} md={3}>
                  <TextField fullWidth type="number" label="Avaliações" value={c.google_reviews ?? ''} onChange={(e) => setC({ ...c, google_reviews: e.target.value })} />
                </Grid>
              </Grid>
              <Stack direction="row" spacing={1} sx={{ mt: 2 }} flexWrap="wrap" useFlexGap>
                <TextField size="small" label="Buscar por (opcional)" placeholder={c.name} value={placeQuery} onChange={(e) => setPlaceQuery(e.target.value)} sx={{ minWidth: 260 }} />
                <LoadingButton variant="soft" loading={searching} onClick={searchPlace}>Buscar no Google</LoadingButton>
                <Button component="a" target="_blank" rel="noopener noreferrer" href="https://developers.google.com/maps/documentation/places/web-service/place-id" size="small">
                  Buscar manualmente (Place ID Finder)
                </Button>
              </Stack>
              {places && places.length === 0 && <Alert severity="info" sx={{ mt: 2 }}>Nenhum local encontrado. Deixe o Place ID em branco ou tente outro nome.</Alert>}
              {places && places.length > 0 && (
                <Stack spacing={1} sx={{ mt: 2 }}>
                  {places.map((p, i) => (
                    <Stack key={p.placeId} direction="row" spacing={2} alignItems="center" justifyContent="space-between" sx={{ p: 1.5, border: 1, borderColor: 'divider', borderRadius: 1 }}>
                      <div>
                        <Typography variant="subtitle2">Candidato {i + 1}{i === 0 ? ' (mais provável)' : ''}</Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ wordBreak: 'break-all' }}>{p.placeId}</Typography>
                      </div>
                      <Stack direction="row" spacing={1}>
                        <Button size="small" component="a" href={p.mapsUrl} target="_blank" rel="noopener noreferrer">Conferir no Maps</Button>
                        <Button size="small" variant="contained" onClick={() => { setC({ ...c, place_id: p.placeId }); setPlaces(null); toast.info('Place ID preenchido. Clique em Atualizar para salvar.'); }}>
                          Usar este
                        </Button>
                      </Stack>
                    </Stack>
                  ))}
                </Stack>
              )}
            </Card>

            <Card sx={{ p: 3 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                <Typography variant="h6">Horário de funcionamento</Typography>
                <Button size="small" onClick={copyMonday}>Copiar segunda para dias úteis</Button>
              </Stack>
              <Stack spacing={1.5}>
                {DAYS.map(([d, label]) => {
                  const list = hours[d] || [];
                  return (
                    <Stack key={d} direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                      <Typography sx={{ width: 90 }}>{label}</Typography>
                      {list.length === 0 && <Typography variant="body2" color="text.secondary" sx={{ width: 70 }}>Fechado</Typography>}
                      {list.map(([a, b], i) => (
                        <Stack key={i} direction="row" spacing={0.5} alignItems="center">
                          <TextField size="small" type="time" value={a} onChange={(e) => setDay(d, list.map((x, j) => (j === i ? [e.target.value, x[1]] : x)) as [string, string][])} />
                          <span>às</span>
                          <TextField size="small" type="time" value={b} onChange={(e) => setDay(d, list.map((x, j) => (j === i ? [x[0], e.target.value] : x)) as [string, string][])} />
                          <Button size="small" color="error" onClick={() => setDay(d, list.filter((_, j) => j !== i))}>Remover</Button>
                        </Stack>
                      ))}
                      {list.length < 3 && (
                        <Button size="small" onClick={() => setDay(d, [...list, list.length ? ['14:00', '18:00'] : ['08:00', '18:00']])}>
                          {list.length ? '+ Intervalo' : 'Abrir'}
                        </Button>
                      )}
                    </Stack>
                  );
                })}
              </Stack>
              <Typography variant="caption" color="text.secondary" sx={{ mt: 1.5, display: 'block' }}>
                Deixe todos fechados para não exibir horário na página da empresa.
              </Typography>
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
