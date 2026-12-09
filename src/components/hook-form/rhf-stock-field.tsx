import { useState } from 'react';
import {
  Box,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Grid,
} from '@mui/material';
import StorageIcon from '@mui/icons-material/Storage';
import { useFormContext } from 'react-hook-form';
import { toast } from 'src/components/snackbar';

import { NumericStepperInput } from './numeric-stepper-input';

interface RHFStockFieldProps {
  currentNameField: string;
  minNameField: string;
  maxNameField: string;
  label?: string;
}

export function RHFStockField({
  currentNameField,
  minNameField,
  maxNameField,
  label = 'Estoque',
}: RHFStockFieldProps) {
  const { watch, setValue } = useFormContext();
  const [stockModalOpen, setStockModalOpen] = useState(false);
  const [currentDraft, setCurrentDraft] = useState('');
  const [minDraft, setMinDraft] = useState('');
  const [maxDraft, setMaxDraft] = useState('');

  const currentValue = watch(currentNameField);
  const minValue = watch(minNameField);
  const maxValue = watch(maxNameField);

  const handleOpenStockModal = () => {
    setCurrentDraft(String(currentValue ?? 0));
    setMinDraft(String(minValue ?? 0));
    setMaxDraft(String(maxValue ?? 0));
    setStockModalOpen(true);
  };

  const handleCloseStockModal = () => {
    setStockModalOpen(false);
  };

  const handleSaveStock = () => {
    const currentNum = currentDraft ? Number(currentDraft) : null;
    const minNum = minDraft ? Number(minDraft) : null;
    const maxNum = maxDraft ? Number(maxDraft) : null;

    if (currentNum !== null && minNum !== null && maxNum !== null) {
      if (minNum > currentNum) {
        toast.warning('Estoque mínimo não pode ser maior que o atual');
        return;
      }
      if (maxNum < currentNum) {
        toast.warning('Estoque máximo não pode ser menor que o atual');
        return;
      }
    }

    setValue(currentNameField, currentNum, { shouldDirty: true, shouldValidate: true });
    setValue(minNameField, minNum, { shouldDirty: true, shouldValidate: true });
    setValue(maxNameField, maxNum, { shouldDirty: true, shouldValidate: true });
    handleCloseStockModal();
  };

  return (
    <>
      <Box
        onClick={handleOpenStockModal}
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          p: 1,
          bgcolor: 'grey.100',
          borderRadius: 1,
          cursor: 'pointer',
          transition: 'all 0.2s',
          '&:hover': {
            bgcolor: 'grey.200',
          },
        }}
      >
        <Box sx={{ flex: 1 }}>
          <Box sx={{ fontSize: '0.875rem', fontWeight: 500 }}>
            <strong>{label}:</strong> {currentValue ?? 0}
          </Box>
          {minValue !== undefined && maxValue !== undefined && (
            <Box sx={{ fontSize: '0.75rem', color: 'text.secondary', mt: 0.25 }}>
              Min: {minValue} | Max: {maxValue}
            </Box>
          )}
        </Box>
        <IconButton size="small" title="Editar estoque">
          <StorageIcon fontSize="small" />
        </IconButton>
      </Box>

      <Dialog open={stockModalOpen} onClose={handleCloseStockModal} maxWidth="sm" fullWidth>
        <DialogTitle>Editar {label}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <NumericStepperInput
                label="Estoque Atual"
                value={currentDraft}
                onChange={setCurrentDraft}
              />
            </Grid>
            <Grid item xs={12}>
              <NumericStepperInput
                label="Estoque Mínimo"
                value={minDraft}
                onChange={setMinDraft}
              />
            </Grid>
            <Grid item xs={12}>
              <NumericStepperInput
                label="Estoque Máximo"
                value={maxDraft}
                onChange={setMaxDraft}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseStockModal} variant="outlined">
            Cancelar
          </Button>
          <Button onClick={handleSaveStock} variant="contained">
            Salvar
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
