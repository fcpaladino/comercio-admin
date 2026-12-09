import Avatar from '@mui/material/Avatar';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

type IdentityCellProps = {
  name?: unknown;
  id?: unknown;
  code?: unknown;
  image?: unknown;
  codePrefix?: unknown;
};

export default function IdentityCell({ name, id, code, image, codePrefix }: IdentityCellProps) {
  const displayName = String(name ?? '—').trim() || '—';
  const displayCode = code ?? id ?? '—';

  return (
    <Stack direction="row" alignItems="center" spacing={1.5} sx={{ py: 0.75 }}>
      <Avatar
        src={typeof image === 'string' ? image : undefined}
        sx={{
          width: 36,
          height: 36,
          bgcolor: 'primary.lighter',
          color: 'primary.dark',
          fontWeight: 700,
        }}
      >
        {!image && displayName.charAt(0).toUpperCase()}
      </Avatar>
      <Stack spacing={0.25}>
        <Typography variant="body2" fontWeight={600}>
          {displayName}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {codePrefix ? `${String(codePrefix)} · ` : ''}Código: {String(displayCode)}
        </Typography>
      </Stack>
    </Stack>
  );
}
