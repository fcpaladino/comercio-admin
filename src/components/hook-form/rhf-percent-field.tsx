import { Controller, useFormContext } from 'react-hook-form';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';

type Props = {
  name: string;
  label: string;
  min?: number;
  max?: number;
};

export function RHFPercentField({ name, label, min = 0, max = 100 }: Props) {
  const { control } = useFormContext();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => {
        const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
          const { value: input } = e.target;

          if (input === '' || input === null) {
            field.onChange(null);
            return;
          }

          const raw = input.replace(/\D/g, '');
          if (!raw) {
            field.onChange(null);
            return;
          }

          let numeric = parseFloat(raw) / 100;
          numeric = Math.min(Math.max(numeric, min), max);

          field.onChange(numeric);
        };

        return (
          <TextField
            {...field}
            fullWidth
            label={label}
            value={formatPercent(field.value)}
            onChange={handleChange}
            onBlur={field.onBlur}
            error={!!error}
            helperText={error?.message}
            inputProps={{ inputMode: 'numeric' }}
            InputProps={{
              endAdornment: <InputAdornment position="end">%</InputAdornment>,
            }}
          />
        );
      }}
    />
  );
}

function formatPercent(value?: number | string) {
  if (value == null || value === '') return '';

  const numValue = typeof value === 'string' ? parseFloat(value) : value;
  if (Number.isNaN(numValue)) return '';

  // Display as integer percentage, e.g. 0.25 => "25", 25 => "25"
  const percent = numValue <= 1 ? numValue * 100 : numValue;
  return String(Math.round(percent * 100) / 100);
}

