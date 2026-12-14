import { toast } from 'sonner';
import { Helmet } from 'react-helmet-async';
import { useState, useEffect } from 'react';

import Card from '@mui/material/Card';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import Checkbox from '@mui/material/Checkbox';
import FormGroup from '@mui/material/FormGroup';
import FormControlLabel from '@mui/material/FormControlLabel';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import Grid from '@mui/material/Unstable_Grid2';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import LoadingButton from '@mui/lab/LoadingButton';
import LinearProgress from '@mui/material/LinearProgress';

import { api } from 'src/api';
import { paths } from 'src/routes/paths';
import { CONFIG } from 'src/config-global';
import { maskPhone } from 'src/utils/mask';
import { LocationPicker } from 'src/components/location-picker/location-picker';
import { useAuthContext } from 'src/auth/auth-context';

import { PropertyPhotos } from 'src/components/property-photos/property-photos';
import { useRouter, useParams } from 'src/routes/hooks';
import { DashboardContent } from 'src/layouts/dashboard';

// ----------------------------------------------------------------------

const TYPES = [
  ['casa', 'Casa'], ['apartamento', 'Apartamento'], ['terreno', 'Terreno'], ['comercial', 'Imóvel comercial'],
  ['sala', 'Sala comercial'], ['chacara', 'Chácara/Sítio'], ['outro', 'Outro'],
];

const NUMBERS: [string, string][] = [
  ['price', 'Preço (R$)'], ['condo_fee', 'Condomínio (R$)'], ['iptu', 'IPTU (R$)'],
  ['area_m2', 'Área total / terreno (m²)'], ['built_area_m2', 'Área construída (m²)'], ['year_built', 'Ano de construção'],
  ['bedrooms', 'Quartos'], ['suites', 'Suítes'], ['bathrooms', 'Banheiros'],
  ['parking', 'Vagas'], ['floor', 'Andar'],
];
const DECIMALS = ['price', 'condo_fee', 'iptu', 'area_m2', 'built_area_m2'];

const FEATURES: [string, string][] = [
  ['mobiliado', 'Mobiliado'],
  ['pets', 'Aceita pets'],
  ['piscina', 'Piscina'],
  ['churrasqueira', 'Churrasqueira'],
  ['area_gourmet', 'Área gourmet'],
  ['jardim', 'Jardim'],
  ['quintal', 'Quintal'],
  ['varanda', 'Varanda/Sacada'],
  ['elevador', 'Elevador'],
  ['portaria', 'Portaria 24h'],
  ['condominio_fechado', 'Condomínio fechado'],
  ['academia', 'Academia'],
  ['salao_festas', 'Salão de festas'],
  ['playground', 'Playground'],
  ['ar_condicionado', 'Ar-condicionado'],
  ['armarios', 'Armários embutidos'],
  ['cozinha_planejada', 'Cozinha planejada'],
  ['energia_solar', 'Energia solar'],
  ['alarme', 'Alarme/Câmeras'],
  ['cerca_eletrica', 'Cerca elétrica'],
  ['murado', 'Murado'],
  ['esquina', 'De esquina'],
  ['escritura', 'Escritura registrada'],
  ['financiamento', 'Aceita financiamento'],
  ['permuta', 'Aceita permuta'],
];

const EMPTY: Record<string, any> = {
  reference: '', title: '', purpose: 'venda', type: 'casa', city_name: '', uf: '', company_id: '', price: '', condo_fee: '', area_m2: '',
  lat: '', lng: '', iptu: '', built_area_m2: '', suites: '', floor: '', year_built: '', features: [] as string[],
  bedrooms: '', bathrooms: '', parking: '', cep: '', neighborhood: '', address: '', address_number: '', complement: '', description: '',
  contact_phone: '', contact_whatsapp: '', contact_email: '', photos: [] as string[], status: 'active', owner_id: '',
};

const onlyDigits = (v: string) => v.replace(/\D/g, '').slice(0, 8);
const maskCep = (v: string) => {
  const d = onlyDigits(v);
  return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
};

export default function MyPropertyEditPage() {
  const { id } = useParams();
  const router = useRouter();
  const { isStaff } = useAuthContext();
  const listPath = isStaff ? paths.properties.root : paths.my.properties;
  const [owners, setOwners] = useState<{ id: number; name: string; email: string; role: string; max_photos?: number }[]>([]);
  const [meId, setMeId] = useState<number | null>(null);
  const [myMax, setMyMax] = useState(5);
  const [f, setF] = useState<Record<string, any> | null>(id ? null : EMPTY);
  const [companies, setCompanies] = useState<{ id: number; name: string }[]>([]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [cepState, setCepState] = useState<{ loading: boolean; error: string; note: string }>({ loading: false, error: '', note: '' });

  useEffect(() => {
    if (isStaff) api<any[]>('/users').then((u) => setOwners(u.filter((x) => x.active))).catch(() => {});
    api<{ id: number; max_photos: number }>('/me')
      .then((m) => {
        setMeId(m.id);
        setMyMax(m.max_photos || 5);
      })
      .catch(() => {});
  }, [isStaff]);

  const ownerId = f?.owner_id;
  useEffect(() => {
    // Cliente: as próprias empresas. Equipe: as empresas do cliente escolhido.
    if (!isStaff) {
      api<any[]>('/my/companies').then(setCompanies).catch(() => {});
    } else if (ownerId) {
      api<any[]>(`/users/${ownerId}/companies`).then(setCompanies).catch(() => setCompanies([]));
    } else {
      setCompanies([]);
    }
  }, [isStaff, ownerId]);

  useEffect(() => {
    if (!id) return;
    api(`/my/properties/${id}`)
      .then((p: any) => {
        const next: Record<string, any> = { ...EMPTY };
        Object.keys(EMPTY).forEach((k) => {
          if (k !== 'photos' && k !== 'features' && p[k] != null) next[k] = p[k];
        });
        next.photos = p.photos || [];
        next.features = p.features || [];
        next.contact_phone = maskPhone(next.contact_phone);
        next.contact_whatsapp = maskPhone(next.contact_whatsapp);
        setF(next);
      })
      .catch((e) => setError(e.message));
  }, [id]);

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f!, [k]: e.target.value });

  /** Digitou o CEP completo: busca no ViaCEP e preenche endereço, bairro e cidade. */
  async function onCep(raw: string) {
    const masked = maskCep(raw);
    setF((cur) => (cur ? { ...cur, cep: masked } : cur));
    setCepState({ loading: false, error: '', note: '' });
    const digits = onlyDigits(raw);
    if (digits.length !== 8) {
      // CEP incompleto: cidade e UF não valem mais (só vêm de um CEP válido)
      setF((cur) => (cur ? { ...cur, city_name: '', uf: '' } : cur));
      return;
    }
    setCepState({ loading: true, error: '', note: '' });
    try {
      const res = await fetch(`https://viacep.com.br/ws/${digits}/json/`);
      const d = await res.json();
      if (!res.ok || d.erro) {
        setF((cur) => (cur ? { ...cur, city_name: '', uf: '' } : cur));
        setCepState({ loading: false, error: 'CEP não encontrado. Confira os números.', note: '' });
        return;
      }
      setF((cur) =>
        cur
          ? {
              ...cur,
              address: d.logradouro || cur.address,
              neighborhood: d.bairro || cur.neighborhood,
              city_name: d.localidade || cur.city_name,
              uf: d.uf || cur.uf,
            }
          : cur
      );
      setCepState({
        loading: false,
        error: '',
        note: `${d.localidade}/${d.uf} — endereço preenchido.`,
      });
    } catch {
      setCepState({ loading: false, error: 'Não foi possível consultar o CEP agora. Tente novamente em instantes.', note: '' });
    }
  }

  // Limite de fotos do dono do imóvel (a equipe pode cadastrar para outro usuário).
  const photoMax = (isStaff && f?.owner_id ? owners.find((u: any) => u.id === Number(f.owner_id))?.max_photos : undefined) ?? myMax;

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!f) return;
    const body: Record<string, any> = { ...f };
    ['lat', 'lng', ...DECIMALS, 'bedrooms', 'suites', 'bathrooms', 'parking', 'floor', 'year_built', 'company_id', 'owner_id'].forEach((k) => {
      body[k] = body[k] === '' || body[k] == null ? null : Number(body[k]);
    });
    if (!f.city_name || !f.uf) return toast.error('Informe o CEP do imóvel: a cidade e o estado são preenchidos por ele.');
    setSaving(true);
    try {
      if (id) await api(`/my/properties/${id}`, { method: 'PUT', body });
      else await api('/my/properties', { method: 'POST', body });
      toast.success('Imóvel salvo.');
      router.push(listPath);
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Helmet><title>{id ? 'Editar imóvel' : 'Anunciar imóvel'} | {CONFIG.site.name}</title></Helmet>
      <DashboardContent>
      <Typography variant="h4" sx={{ mb: 3 }}>{id ? 'Editar imóvel' : isStaff ? 'Cadastrar imóvel' : 'Anunciar imóvel'}</Typography>

      {error && <Alert severity="error">{error}</Alert>}
      {!f && !error && <LinearProgress />}

      {f && (
        <Stack component="form" onSubmit={save} spacing={3}>
          {isStaff && (
            <Card sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ mb: 3 }}>Cliente dono do imóvel</Typography>
              <TextField
                select fullWidth label="Cliente" value={f.owner_id} onChange={set('owner_id')}
                disabled={!!id}
                SelectProps={{ displayEmpty: true }}
                InputLabelProps={{ shrink: true }}
                helperText={id ? 'O dono do anúncio não pode ser trocado.' : 'Deixe vazio para cadastrar no seu próprio usuário, ou escolha um cliente (ele poderá editar na área dele).'}
              >
                <MenuItem value="">Eu mesmo (usuário logado)</MenuItem>
                {owners.map((u) => <MenuItem key={u.id} value={u.id}>{u.name} — {u.email}{u.id === meId ? ' (você)' : u.role === 'admin' ? ' (equipe)' : ''}</MenuItem>)}
              </TextField>
            </Card>
          )}

          <Card sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 3 }}>Informações principais</Typography>
            <Grid container spacing={2}>
              <Grid xs={12} md={4}><TextField fullWidth label="Referência" value={f.reference} onChange={set('reference')} inputProps={{ maxLength: 60 }} helperText="Seu código interno, usado na importação CSV. Vazio: gera ID do cliente-ID do imóvel." /></Grid>
              <Grid xs={12} md={8}><TextField fullWidth required label="Título do anúncio" value={f.title} onChange={set('title')} helperText="Ex.: Casa com 3 quartos e quintal no Centro" /></Grid>
              <Grid xs={12} md={4}>
                <TextField select fullWidth label="Finalidade" value={f.purpose} onChange={set('purpose')}>
                  <MenuItem value="venda">Venda</MenuItem>
                  <MenuItem value="aluguel">Aluguel</MenuItem>
                </TextField>
              </Grid>
              <Grid xs={12} md={4}>
                <TextField select fullWidth label="Tipo" value={f.type} onChange={set('type')}>
                  {TYPES.map(([v, l]) => <MenuItem key={v} value={v}>{l}</MenuItem>)}
                </TextField>
              </Grid>
              <Grid xs={12} md={4}>
                <TextField
                  fullWidth label="CEP" value={f.cep} onChange={(e) => onCep(e.target.value)}
                  inputProps={{ inputMode: 'numeric', maxLength: 9, autoComplete: 'postal-code' }}
                  placeholder="00000-000"
                  required
                  error={!!cepState.error}
                  helperText={cepState.loading ? 'Buscando CEP…' : cepState.error || cepState.note || undefined}
                />
              </Grid>
              <Grid xs={12} md={6}>
                <TextField fullWidth label="Rua / Logradouro" value={f.address} onChange={set('address')} />
              </Grid>
              <Grid xs={12} sm={4} md={2}>
                <TextField fullWidth label="Número" value={f.address_number} onChange={set('address_number')} />
              </Grid>
              <Grid xs={12} sm={8} md={4}>
                <TextField fullWidth label="Complemento" value={f.complement} onChange={set('complement')} placeholder="Apto, bloco, sala…" />
              </Grid>
              <Grid xs={12} md={4}>
                <TextField fullWidth label="Bairro" value={f.neighborhood} onChange={set('neighborhood')} />
              </Grid>
              <Grid xs={12} sm={8} md={6}>
                <TextField fullWidth disabled label="Cidade" value={f.city_name} placeholder="Preenchida pelo CEP" InputLabelProps={{ shrink: true }} />
              </Grid>
              <Grid xs={12} sm={4} md={2}>
                <TextField fullWidth disabled label="UF" value={f.uf} InputLabelProps={{ shrink: true }} />
              </Grid>
              {companies.length > 0 && (
                <Grid xs={12}>
                  <TextField select fullWidth label="Anunciar em nome da empresa (opcional)" value={f.company_id} onChange={set('company_id')}>
                    <MenuItem value="">Nenhuma</MenuItem>
                    {companies.map((c) => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}
                  </TextField>
                </Grid>
              )}
            </Grid>
          </Card>

          <Card sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 1 }}>Localização no mapa</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Marque o ponto exato do imóvel. Com isso o anúncio mostra os estabelecimentos próximos.
            </Typography>
            <LocationPicker
              lat={f.lat === '' || f.lat == null ? null : Number(f.lat)}
              lng={f.lng === '' || f.lng == null ? null : Number(f.lng)}
              query={[f.address, f.address_number, f.neighborhood, f.city_name, f.uf, 'Brasil'].filter(Boolean).join(', ')}
              onChange={(la, ln) => setF((cur) => (cur ? { ...cur, lat: la ?? '', lng: ln ?? '' } : cur))}
            />
          </Card>

          <Card sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 3 }}>Valores e características</Typography>
            <Grid container spacing={2}>
              {NUMBERS.map(([k, label]) => (
                <Grid xs={6} md={4} key={k}>
                  <TextField fullWidth type="number" label={label} value={f[k]} onChange={set(k)} inputProps={{ min: 0, step: DECIMALS.includes(k) ? '0.01' : '1' }} />
                </Grid>
              ))}
            </Grid>
            <Typography variant="subtitle2" sx={{ mt: 3, mb: 1 }}>Comodidades e condições</Typography>
            <FormGroup row>
              {FEATURES.map(([k, label]) => (
                <FormControlLabel
                  key={k}
                  sx={{ width: { xs: '100%', sm: '50%', md: '25%' }, mr: 0 }}
                  label={label}
                  control={
                    <Checkbox
                      checked={f.features.includes(k)}
                      onChange={(e) => setF({ ...f, features: e.target.checked ? [...f.features, k] : f.features.filter((x: string) => x !== k) })}
                    />
                  }
                />
              ))}
            </FormGroup>
          </Card>

          <Card sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 3 }}>Descrição e fotos</Typography>
            <Stack spacing={2}>
              <TextField fullWidth multiline minRows={5} label="Descrição" value={f.description} onChange={set('description')} />
              <PropertyPhotos photos={f.photos} onChange={(photos) => setF({ ...f, photos })} max={photoMax} />
            </Stack>
          </Card>

          <Card sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 3 }}>Contato</Typography>
            <Grid container spacing={2}>
              <Grid xs={12} md={4}><TextField fullWidth label="Telefone" value={f.contact_phone} onChange={(e) => setF({ ...f, contact_phone: maskPhone(e.target.value) })} placeholder="(00) 0000-0000" inputProps={{ inputMode: 'tel', maxLength: 15 }} /></Grid>
              <Grid xs={12} md={4}><TextField fullWidth label="WhatsApp" value={f.contact_whatsapp} onChange={(e) => setF({ ...f, contact_whatsapp: maskPhone(e.target.value) })} placeholder="(00) 00000-0000" inputProps={{ inputMode: 'tel', maxLength: 15 }} /></Grid>
              <Grid xs={12} md={4}><TextField fullWidth type="email" label="E-mail" value={f.contact_email} onChange={set('contact_email')} /></Grid>
            </Grid>
          </Card>

          <Stack direction="row" justifyContent="space-between">
            <Button color="inherit" onClick={() => router.push(listPath)}>Cancelar</Button>
            <LoadingButton type="submit" variant="contained" loading={saving}>{id ? 'Salvar alterações' : isStaff ? 'Cadastrar imóvel' : 'Publicar anúncio'}</LoadingButton>
          </Stack>
        </Stack>
      )}
      </DashboardContent>
    </>
  );
}
