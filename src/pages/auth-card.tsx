import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

// ----------------------------------------------------------------------

/** Moldura das telas de acesso (login, esqueci a senha, redefinir). */
export function AuthCard({ subtitle, children }: { subtitle: string; children: React.ReactNode }) {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        p: 2,
        background: 'radial-gradient(circle at 50% 30%, #12306B 0%, #0A1F44 70%)',
      }}
    >
      <Card sx={{ p: { xs: 3, sm: 5 }, width: 1, maxWidth: 440 }}>
        <Stack alignItems="center" spacing={1} sx={{ mb: 4 }}>
          <Box component="img" src="/logo/logo-icon.svg" alt="" sx={{ width: 72 }} />
          <Typography variant="h4" sx={{ fontWeight: 800 }}>
            <Box component="span" sx={{ color: '#0A1F44' }}>Comércio</Box>
            <Box component="span" sx={{ color: 'secondary.main' }}>Local</Box>
          </Typography>
          <Typography variant="body2" color="text.secondary" textAlign="center">{subtitle}</Typography>
        </Stack>
        {children}
      </Card>
    </Box>
  );
}
