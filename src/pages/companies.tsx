import { toast } from 'sonner';
import { Helmet } from 'react-helmet-async';
import { useState, useEffect, useCallback } from 'react';

import Chip from '@mui/material/Chip';
import Menu from '@mui/material/Menu';
import Button from '@mui/material/Button';
import Switch from '@mui/material/Switch';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';

import { api } from 'src/api';
import { paths } from 'src/routes/paths';
import { CONFIG } from 'src/config-global';

import { Iconify } from 'src/components/iconify';
import IdentityCell from 'src/components/admin-list-default/identity-cell';
import AdminListDefault, { type ListFilters } from 'src/components/admin-list-default/admin-list-default';

// ----------------------------------------------------------------------

type Company = {
  id: number; name: string; cnpj: string | null; is_mei: boolean; published: boolean; origin: string; city_name: string;
  category_name: string | null; featured: boolean; show_phone: boolean; show_email: boolean; show_legal_name: boolean;
};
type Flag = 'published' | 'show_phone' | 'show_email' | 'show_legal_name' | 'featured';

const BULK: { field: string; value: boolean; label: string }[] = [
  { field: 'show_phone', value: true, label: 'Mostrar telefones' },
  { field: 'show_phone', value: false, label: 'Ocultar telefones' },
  { field: 'show_email', value: true, label: 'Mostrar e-mails' },
  { field: 'show_email', value: false, label: 'Ocultar e-mails' },
];

export default function CompaniesPage() {
  const [cities, setCities] = useState<{ id: string; name: string }[]>([]);
  const [anchor, setAnchor] = useState<null | HTMLElement>(null);
  const [filtersNow, setFiltersNow] = useState<ListFilters>({});
  const [reloadKey, setReloadKey] = useState(0);
  const [flags, setFlags] = useState<Record<string, Partial<Company>>>({});

  useEffect(() => {
    api<any>('/stats')
      .then((s) => setCities([{ id: '', name: 'Todas' }, ...s.byCity.map((c: any) => ({ id: c.slug ?? c.name, name: c.name }))]))
      .catch(() => {});
  }, []);

  const fetcher = useCallback(async ({ page, filters }: { page: number; filters: ListFilters }) => {
    setFiltersNow(filters);
    const perPage = 30;
    const qs = new URLSearchParams({ page: String(page), perPage: String(perPage) });
    if (filters.name?.value) qs.set('q', String(filters.name.value));
    if (filters.city?.value) qs.set('city', String(filters.city.value));
    if (filters.mei?.value) qs.set('mei', String(filters.mei.value));
    const r = await api<{ total: number; items: Company[] }>(`/companies?${qs}`);
    setFlags({});
    return { items: r.items, total: r.total, perPage };
  }, []);

  async function toggle(c: Company, field: Flag) {
    const current = (flags[c.id]?.[field] ?? c[field]) as boolean;
    try {
      await api(`/companies/${c.id}`, { method: 'PATCH', body: { [field]: !current } });
      setFlags((f) => ({ ...f, [c.id]: { ...f[c.id], [field]: !current } }));
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  async function bulk(field: string, value: boolean) {
    setAnchor(null);
    const alvo = `${filtersNow.city?.value ? 'a cidade filtrada' : 'TODAS as cidades'}${
      filtersNow.mei?.value ? (filtersNow.mei.value === 'true' ? ', só MEI' : ', sem MEI') : ''
    }`;
    if (!window.confirm(`Definir "${field}" = ${value} para ${alvo}?`)) return;
    try {
      const r = await api<{ updated: number }>('/companies/bulk-visibility', {
        method: 'POST',
        body: {
          field, value,
          ...(filtersNow.city?.value ? { city: filtersNow.city.value } : {}),
          ...(filtersNow.mei?.value ? { mei: filtersNow.mei.value === 'true' } : {}),
        },
      });
      toast.success(`${r.updated} empresas atualizadas.`);
      setReloadKey((k) => k + 1);
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  const switchCol = (id: Flag, label: string) => ({
    id,
    label,
    show: true,
    filterType: 'text',
    align: 'center',
    fn: (row: Company) => (
      <Switch size="small" checked={Boolean(flags[row.id]?.[id] ?? row[id])} onChange={() => toggle(row, id)} />
    ),
  });

  const columns = [
    {
      id: 'name',
      label: 'Empresa',
      show: true,
      search: true,
      filterType: 'text',
      fn: (row: Company) => (
        <IdentityCell
          name={row.name}
          id={row.id}
          codePrefix={row.cnpj || undefined}
        />
      ),
    },
    {
      id: 'city_name',
      label: 'Cidade',
      show: true,
      filterType: 'text',
      fn: (row: Company) => <Typography variant="body2">{row.city_name}</Typography>,
    },
    {
      id: 'category_name',
      label: 'Categoria',
      show: true,
      filterType: 'text',
      fn: (row: Company) => <Typography variant="body2">{row.category_name || '—'}</Typography>,
    },
    {
      id: 'mei',
      label: 'Porte',
      show: true,
      filterType: 'text',
      fn: (row: Company) => (row.is_mei ? <Chip size="small" label="MEI" color="secondary" variant="soft" /> : <Typography variant="body2" color="text.secondary">—</Typography>),
    },
    { id: 'origin', label: 'Origem', show: true, filterType: 'text', fn: (row: Company) => <Typography variant="body2">{row.origin}</Typography> },
    switchCol('published', 'Publicada'),
    switchCol('featured', 'Destaque'),
    switchCol('show_phone', 'Telefone'),
    switchCol('show_email', 'E-mail'),
    switchCol('show_legal_name', 'Razão social'),
  ];

  return (
    <>
      <Helmet><title>Empresas | {CONFIG.site.name}</title></Helmet>

      <AdminListDefault
        title="Empresas"
        heading="Empresas"
        breadcrumb={[{ name: 'Diretório', href: paths.dashboard.root }, { name: 'Empresas' }]}
        columns={columns}
        fetcher={fetcher}
        reloadKey={reloadKey}
        actions={{ edit: paths.company.edit }}
        filtersInputs={[
          { type: 'select', name: 'city', id: 'city', label: 'Cidade', options: cities },
          {
            type: 'select', name: 'mei', id: 'mei', label: 'MEI',
            options: [{ id: '', name: 'Todos' }, { id: 'true', name: 'Só MEI' }, { id: 'false', name: 'Sem MEI' }],
          },
        ]}
        headerActions={
          <>
            <Button
              variant="outlined"
              color="inherit"
              startIcon={<Iconify icon="solar:eye-bold-duotone" />}
              endIcon={<Iconify icon="eva:arrow-ios-downward-fill" width={16} />}
              onClick={(e) => setAnchor(e.currentTarget)}
            >
              Visibilidade em lote
            </Button>
            <Menu anchorEl={anchor} open={!!anchor} onClose={() => setAnchor(null)}>
              {BULK.map((b) => (
                <MenuItem key={b.label} onClick={() => bulk(b.field, b.value)}>{b.label} (filtro atual)</MenuItem>
              ))}
            </Menu>
          </>
        }
      />
    </>
  );
}
