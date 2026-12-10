import { toast } from 'sonner';
import { Helmet } from 'react-helmet-async';
import { useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Switch from '@mui/material/Switch';
import Dialog from '@mui/material/Dialog';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import LoadingButton from '@mui/lab/LoadingButton';
import DialogTitle from '@mui/material/DialogTitle';
import ToggleButton from '@mui/material/ToggleButton';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import FormControlLabel from '@mui/material/FormControlLabel';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';

import { api } from 'src/api';
import { paths } from 'src/routes/paths';
import { CONFIG } from 'src/config-global';

import { Iconify } from 'src/components/iconify';
import AdminListDefault from 'src/components/admin-list-default/admin-list-default';

// ----------------------------------------------------------------------

type Slot = { key: string; label: string; size: string };
type Ad = {
  id: number; slot: string; name: string; kind: 'manual' | 'adsense'; image_url: string | null; link_url: string | null;
  alt: string | null; adsense_slot: string | null; weight: number; active: boolean; starts_at: string | null; ends_at: string | null;
};
type Settings = { adsense_client: string | null; adsense_enabled: boolean; show_placeholder: boolean };

const EMPTY: Omit<Ad, 'id'> = {
  slot: 'global_top', name: '', kind: 'manual', image_url: '', link_url: '', alt: '', adsense_slot: '',
  weight: 1, active: true, starts_at: null, ends_at: null,
};

const toDate = (v: string | null) => (v ? v.slice(0, 10) : '');
const fmtDate = (v: string | null) => (v ? new Date(v).toLocaleDateString('pt-BR') : '');

export default function AdsPage() {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [reloadKey, setReloadKey] = useState(0);
  const [editing, setEditing] = useState<(Omit<Ad, 'id'> & { id?: number }) | null>(null);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    api<Slot[]>('/ads/slots').then(setSlots).catch(() => {});
  }, []);

  const slotOf = (key: string) => slots.find((s) => s.key === key);

  const fetcher = useCallback(async ({ filters }: { page: number; filters: any }) => {
    const all = await api<Ad[]>('/ads');
    const q = String(filters.name?.value || '').toLowerCase();
    const items = q ? all.filter((a) => a.name.toLowerCase().includes(q)) : all;
    return { items, total: items.length, perPage: Math.max(items.length, 1) };
  }, []);

  async function save() {
    if (!editing) return;
    setSaving(true);
    try {
      const body = {
        ...editing,
        image_url: editing.image_url || null,
        link_url: editing.link_url || null,
        alt: editing.alt || null,
        adsense_slot: editing.adsense_slot || null,
        starts_at: editing.starts_at || null,
        ends_at: editing.ends_at || null,
      };
      if (editing.id) await api(`/ads/${editing.id}`, { method: 'PATCH', body });
      else await api('/ads', { method: 'POST', body });
      toast.success('Anúncio salvo.');
      setEditing(null);
      setReloadKey((k) => k + 1);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(a: Ad) {
    try {
      await api(`/ads/${a.id}`, { method: 'PATCH', body: { ...a, active: !a.active } });
      setReloadKey((k) => k + 1);
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  async function openSettings() {
    try {
      setSettings(await api<Settings>('/ads/settings'));
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  async function saveSettings() {
    if (!settings) return;
    setSavingSettings(true);
    try {
      await api('/ads/settings', { method: 'PUT', body: settings });
      toast.success('Configuração do AdSense salva.');
      setSettings(null);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSavingSettings(false);
    }
  }

  const columns = [
    {
      id: 'name',
      label: 'Anúncio',
      show: true,
      search: true,
      filterType: 'text',
      fn: (row: Ad) => (
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Box
            sx={{
              width: 72, height: 44, borderRadius: 1, overflow: 'hidden', flexShrink: 0, bgcolor: 'background.neutral',
              display: 'grid', placeItems: 'center', color: 'text.disabled',
            }}
          >
            {row.kind === 'manual' && row.image_url ? (
              <Box component="img" src={row.image_url} alt="" sx={{ width: 1, height: 1, objectFit: 'cover' }} />
            ) : (
              <Iconify icon="solar:eye-bold-duotone" width={22} />
            )}
          </Box>
          <Typography variant="body2" fontWeight={600}>{row.name}</Typography>
        </Stack>
      ),
    },
    {
      id: 'slot',
      label: 'Espaço',
      show: true,
      filterType: 'text',
      fn: (row: Ad) => (
        <Stack>
          <Typography variant="body2">{slotOf(row.slot)?.label || row.slot}</Typography>
          <Typography variant="caption" color="text.secondary">{slotOf(row.slot)?.size}</Typography>
        </Stack>
      ),
    },
    {
      id: 'kind',
      label: 'Tipo',
      show: true,
      filterType: 'text',
      fn: (row: Ad) => (
        <Chip size="small" variant="soft" color={row.kind === 'manual' ? 'secondary' : 'info'} label={row.kind === 'manual' ? 'Manual' : 'AdSense'} />
      ),
    },
    {
      id: 'period',
      label: 'Período',
      show: true,
      filterType: 'text',
      fn: (row: Ad) => (
        <Typography variant="body2" color="text.secondary">
          {row.starts_at || row.ends_at ? `${fmtDate(row.starts_at) || '…'} → ${fmtDate(row.ends_at) || '…'}` : 'Sem prazo'}
        </Typography>
      ),
    },
    { id: 'weight', label: 'Peso', show: true, filterType: 'text', align: 'center', fn: (row: Ad) => <Typography variant="body2">{row.weight}</Typography> },
    {
      id: 'active',
      label: 'Ativo',
      show: true,
      filterType: 'text',
      align: 'center',
      fn: (row: Ad) => <Switch size="small" checked={row.active} onChange={() => toggleActive(row)} />,
    },
  ];

  const set = (patch: Partial<Ad>) => setEditing((e) => (e ? { ...e, ...patch } : e));

  return (
    <>
      <Helmet><title>Publicidade | {CONFIG.site.name}</title></Helmet>

      <AdminListDefault
        title="Anúncio"
        heading="Publicidade"
        breadcrumb={[{ name: 'Monetização', href: paths.dashboard.root }, { name: 'Publicidade' }]}
        columns={columns}
        fetcher={fetcher}
        reloadKey={reloadKey}
        actions={{
          onEdit: (row: Ad) => setEditing({ ...row, starts_at: toDate(row.starts_at) || null, ends_at: toDate(row.ends_at) || null }),
          delete: (id) => api(`/ads/${id}`, { method: 'DELETE' }),
        }}
        headerActions={
          <>
            <Button variant="outlined" color="inherit" startIcon={<Iconify icon="solar:eye-bold-duotone" />} onClick={openSettings}>
              Google AdSense
            </Button>
            <Button variant="contained" startIcon={<Iconify icon="mingcute:add-line" />} onClick={() => setEditing({ ...EMPTY })}>
              Novo anúncio
            </Button>
          </>
        }
      />

      {/* Anúncio */}
      <Dialog open={!!editing} onClose={() => setEditing(null)} fullWidth maxWidth="sm">
        <DialogTitle>{editing?.id ? 'Editar anúncio' : 'Novo anúncio'}</DialogTitle>
        {editing && (
          <DialogContent>
            <Stack spacing={2.5} sx={{ pt: 1 }}>
              <TextField label="Nome (uso interno)" value={editing.name} onChange={(e) => set({ name: e.target.value })} fullWidth required />

              <TextField select label="Espaço no site" value={editing.slot} onChange={(e) => set({ slot: e.target.value })} fullWidth>
                {slots.map((s) => (
                  <MenuItem key={s.key} value={s.key}>{s.label} — {s.size}</MenuItem>
                ))}
              </TextField>

              <ToggleButtonGroup exclusive fullWidth size="small" color="primary" value={editing.kind} onChange={(_, v) => v && set({ kind: v })}>
                <ToggleButton value="manual">Banner manual</ToggleButton>
                <ToggleButton value="adsense">Google AdSense</ToggleButton>
              </ToggleButtonGroup>

              {editing.kind === 'manual' ? (
                <>
                  <TextField label="URL da imagem do banner" value={editing.image_url ?? ''} onChange={(e) => set({ image_url: e.target.value })} fullWidth
                    helperText={`Tamanho recomendado: ${slotOf(editing.slot)?.size ?? ''} px`} />
                  {editing.image_url && (
                    <Box component="img" src={editing.image_url} alt="" sx={{ maxWidth: 1, maxHeight: 160, objectFit: 'contain', borderRadius: 1, border: '1px dashed', borderColor: 'divider' }} />
                  )}
                  <TextField label="Link de destino" placeholder="https://..." value={editing.link_url ?? ''} onChange={(e) => set({ link_url: e.target.value })} fullWidth />
                  <TextField label="Texto alternativo" value={editing.alt ?? ''} onChange={(e) => set({ alt: e.target.value })} fullWidth />
                </>
              ) : (
                <>
                  <TextField label="ID do bloco de anúncios (data-ad-slot)" placeholder="1234567890" value={editing.adsense_slot ?? ''} onChange={(e) => set({ adsense_slot: e.target.value })} fullWidth
                    helperText="Crie o bloco no painel do AdSense e cole aqui o ID. O ID do publicador é configurado em “Google AdSense”." />
                  <Alert severity="info">O AdSense só é exibido quando está ativado na configuração global. Anúncios manuais ativos do mesmo espaço têm prioridade.</Alert>
                </>
              )}

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <TextField type="date" label="Início" InputLabelProps={{ shrink: true }} value={editing.starts_at ?? ''} onChange={(e) => set({ starts_at: e.target.value || null })} fullWidth />
                <TextField type="date" label="Fim" InputLabelProps={{ shrink: true }} value={editing.ends_at ?? ''} onChange={(e) => set({ ends_at: e.target.value || null })} fullWidth />
                <TextField type="number" label="Peso" inputProps={{ min: 1, max: 100 }} value={editing.weight} onChange={(e) => set({ weight: Number(e.target.value) || 1 })} fullWidth
                  helperText="Maior = aparece mais" />
              </Stack>

              <FormControlLabel label="Ativo" control={<Switch checked={editing.active} onChange={(e) => set({ active: e.target.checked })} />} />
            </Stack>
          </DialogContent>
        )}
        <DialogActions>
          <Button color="inherit" onClick={() => setEditing(null)}>Cancelar</Button>
          <LoadingButton variant="contained" loading={saving} disabled={!editing?.name} onClick={save}>Salvar</LoadingButton>
        </DialogActions>
      </Dialog>

      {/* AdSense */}
      <Dialog open={!!settings} onClose={() => setSettings(null)} fullWidth maxWidth="xs">
        <DialogTitle>Google AdSense</DialogTitle>
        {settings && (
          <DialogContent>
            <Stack spacing={2.5} sx={{ pt: 1 }}>
              <TextField label="ID do publicador" placeholder="ca-pub-0000000000000000" value={settings.adsense_client ?? ''}
                onChange={(e) => setSettings({ ...settings, adsense_client: e.target.value })} fullWidth />
              <FormControlLabel label="Exibir anúncios do AdSense" control={<Switch checked={settings.adsense_enabled} onChange={(e) => setSettings({ ...settings, adsense_enabled: e.target.checked })} />} />
              <FormControlLabel label="Mostrar “Anuncie aqui” nos espaços vazios" control={<Switch checked={settings.show_placeholder} onChange={(e) => setSettings({ ...settings, show_placeholder: e.target.checked })} />} />
              <Typography variant="caption" color="text.secondary">
                O site carrega o script do AdSense com este ID. As alterações aparecem no site em até 1 minuto.
              </Typography>
            </Stack>
          </DialogContent>
        )}
        <DialogActions>
          <Button color="inherit" onClick={() => setSettings(null)}>Cancelar</Button>
          <LoadingButton variant="contained" loading={savingSettings} onClick={saveSettings}>Salvar</LoadingButton>
        </DialogActions>
      </Dialog>
    </>
  );
}
