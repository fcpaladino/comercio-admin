import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';

import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';

type NumericStepperInputProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  min?: number;
  step?: number;
};

const parseNumber = (value: string): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

export function NumericStepperInput({
  label,
  value,
  onChange,
  min = 0,
  step = 1,
}: NumericStepperInputProps) {
  const handleIncrement = () => {
    const nextValue = parseNumber(value) + step;
    onChange(String(nextValue));
  };

  const handleDecrement = () => {
    const nextValue = Math.max(parseNumber(value) - step, min);
    onChange(String(nextValue));
  };

  return (
    <TextField
      fullWidth
      label={label}
      type="number"
      placeholder="0"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      inputProps={{ min: String(min), step: String(step) }}
      InputProps={{
        startAdornment: (
          <InputAdornment position="start">
            <IconButton size="small" onClick={handleDecrement} edge="start" aria-label={`Diminuir ${label}`}>
              <RemoveIcon fontSize="small" />
            </IconButton>
          </InputAdornment>
        ),
        endAdornment: (
          <InputAdornment position="end">
            <IconButton size="small" onClick={handleIncrement} edge="end" aria-label={`Aumentar ${label}`}>
              <AddIcon fontSize="small" />
            </IconButton>
          </InputAdornment>
        ),
      }}
    />
  );
}

