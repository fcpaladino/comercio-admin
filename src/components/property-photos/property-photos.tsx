import { toast } from 'sonner';
import { useRef, useState } from 'react';

import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import LoadingButton from '@mui/lab/LoadingButton';

import { uploadFiles } from 'src/api';
import { compressImage } from 'src/utils/compress-image';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

type Props = {
  photos: string[];
  onChange: (next: string[]) => void;
  /** Máximo de fotos por imóvel deste usuário. */
  max: number;
};

/** Upload de várias fotos: comprime no navegador, envia ao servidor (que valida de novo) e permite escolher a capa. */
export function PropertyPhotos({ photos, onChange, max }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const left = max - photos.length;

  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (!files.length) return;
    if (files.length > left) {
      toast.error(left > 0 ? `Você pode adicionar mais ${left} ${left === 1 ? 'foto' : 'fotos'} (limite de ${max}).` : `Limite de ${max} fotos atingido.`);
      return;
    }
    setBusy(true);
    try {
      const ready = await Promise.all(files.map((f) => compressImage(f)));
      const form = new FormData();
      ready.forEach((f) => form.append('photos', f));
      const r = await uploadFiles<{ photos: string[] }>('/my/properties/photos', form);
      onChange([...photos, ...r.photos]);
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const remove = (i: number) => onChange(photos.filter((_, k) => k !== i));
  const makeCover = (i: number) => onChange([photos[i], ...photos.filter((_, k) => k !== i)]);

  return (
    <Stack spacing={2}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={1}>
        <Typography variant="body2" color="text.secondary">
          {photos.length} de {max} fotos · JPG, PNG ou WEBP · até 2 MB cada (comprimimos automaticamente). A primeira é a capa.
        </Typography>
        <LoadingButton
          variant="outlined"
          loading={busy}
          disabled={left <= 0}
          startIcon={<Iconify icon="solar:camera-add-bold" />}
          onClick={() => input.current?.click()}
        >
          Adicionar fotos
        </LoadingButton>
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={pick} />
      </Stack>

      {photos.length === 0 ? (
        <Box
          onClick={() => !busy && input.current?.click()}
          sx={{
            py: 5, textAlign: 'center', borderRadius: 1.5, cursor: 'pointer', color: 'text.secondary',
            border: (t) => `dashed 1px ${t.vars.palette.divider}`, '&:hover': { bgcolor: 'action.hover' },
          }}
        >
          <Iconify icon="solar:gallery-add-bold" width={36} />
          <Typography variant="subtitle2" sx={{ mt: 1 }}>Clique para escolher as fotos do imóvel</Typography>
          <Typography variant="caption">Você pode selecionar várias de uma vez</Typography>
        </Box>
      ) : (
        <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))' }}>
          {photos.map((src, i) => (
            <Box key={src} sx={{ position: 'relative', borderRadius: 1.5, overflow: 'hidden', aspectRatio: '4 / 3', bgcolor: 'action.hover' }}>
              <Box component="img" src={src} alt={`Foto ${i + 1}`} sx={{ width: 1, height: 1, objectFit: 'cover', display: 'block' }} />
              {i === 0 && <Chip size="small" color="primary" label="Capa" sx={{ position: 'absolute', left: 8, top: 8 }} />}
              <Stack direction="row" spacing={0.5} sx={{ position: 'absolute', right: 6, bottom: 6 }}>
                {i > 0 && (
                  <Tooltip title="Definir como capa">
                    <IconButton size="small" onClick={() => makeCover(i)} sx={{ bgcolor: 'common.white', '&:hover': { bgcolor: 'grey.200' } }}>
                      <Iconify icon="solar:star-bold" width={16} />
                    </IconButton>
                  </Tooltip>
                )}
                <Tooltip title="Remover">
                  <IconButton size="small" color="error" onClick={() => remove(i)} sx={{ bgcolor: 'common.white', '&:hover': { bgcolor: 'grey.200' } }}>
                    <Iconify icon="solar:trash-bin-trash-bold" width={16} />
                  </IconButton>
                </Tooltip>
              </Stack>
            </Box>
          ))}
        </Box>
      )}
      {photos.length > 0 && left <= 0 && (
        <Button size="small" disabled sx={{ alignSelf: 'flex-start' }}>Limite de fotos atingido</Button>
      )}
    </Stack>
  );
}
