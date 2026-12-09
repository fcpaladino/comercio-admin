import { Controller, useFormContext } from 'react-hook-form';
import TextField, { TextFieldProps } from '@mui/material/TextField';

type Props = {
  name: string;
  label: string;
} & Pick<TextFieldProps, 'disabled' | 'placeholder' | 'helperText'>;

export function RHFMoneyField({ name, label, disabled, placeholder, helperText }: Props) {
  const { control } = useFormContext();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <TextField
          {...field}
          fullWidth
          label={label}
          value={formatMoney(field.value)}
          onChange={(e) => {
            const raw = e.target.value.replace(/\D/g, '');
            field.onChange(raw ? Number(raw) / 100 : null);
          }}
          error={!!fieldState.error}
          helperText={fieldState.error?.message || helperText}
          inputProps={{ inputMode: 'numeric' }}
          disabled={disabled}
          placeholder={placeholder}
        />
      )}
    />
  );
}

function formatMoney(value?: number | null) {
  if (value == null) return '';
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}
