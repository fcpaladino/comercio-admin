import { Chip, Stack, Typography } from '@mui/material';
import { UseSetStateReturn } from 'src/hooks/use-set-state';

type Props = {
  filtersInputs?: any;
  filters: UseSetStateReturn<Record<string, any>>;
  onApplyFilters: (filters: Record<string, any>) => void;
  t: any;
  columns: {
    id: string;
    label: string;
    fn: (row: any) => void;
    filterType: string;
    show?: boolean;
    search?: boolean;
    filter?: boolean;
    width?: number;
    align?: string;
  }[];
};

export function AdminActiveFilters({ filters, t, onApplyFilters, columns, filtersInputs }: Props) {
  const activeFilters = Object.entries(filters.state).filter(
    ([, value]) => value && value.value !== '' && value.value !== null
  );

  const handleRemove = (id: string) => {
    // cria novo objeto removendo o filtro específico
    const newFilters = { ...filters.state };
    delete newFilters[id];

    filters.setState(newFilters);
    onApplyFilters(newFilters); // dispara API de novo
  };

  if (activeFilters.length === 0) return null;

  return (
    <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ mb: 2 }} alignItems="center">
      <Typography variant="body2" sx={{ mr: 1, color: 'text.secondary' }}>
        {t('filter.active')}
      </Typography>

      {activeFilters.filter(([k,f]) => (String(f.value) !== "-1" )).map(([key, filter]) => {
        const column = columns.find((c) => c.id === key);
        const label = column?.label || key;
        let value = `${filter?.value || ''}`;

        const input = filtersInputs?.find((f:any) => f.name === key);
        if(input && input?.type === "select"){
          value = input.options.find((f:any) => f.id === filter.value)?.name || '';
        }

        return (
          <Chip
            key={key}
            label={`${label}: ${t(`operator.${filter.operator}`)} ${value}`}
            onDelete={() => handleRemove(key)}
            color="primary"
            variant="outlined"
            size="small"
          />
        );
      })}
    </Stack>
  );
}
