import Box from '@mui/material/Box';

import { CONFIG } from 'src/config-global';

// ----------------------------------------------------------------------

/** iLoja loader: two counter-rotating rings around the bag icon. */
export function BrandSpinner({ size = 72 }: { size?: number }) {
  const icon = Math.round(size * 0.42);
  return (
    <Box sx={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          borderRadius: '50%',
          border: '3px solid transparent',
          borderTopColor: '#FF7A00',
          borderRightColor: '#FF7A00',
          '@keyframes brandSpin': { to: { transform: 'rotate(360deg)' } },
          animation: `brandSpin 0.9s cubic-bezier(0.5, 0.1, 0.5, 0.9) infinite`,
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          inset: size * 0.14,
          borderRadius: '50%',
          border: '3px solid transparent',
          borderBottomColor: '#5C93D6',
          borderLeftColor: '#5C93D6',
          '@keyframes brandSpin': { to: { transform: 'rotate(360deg)' } },
          animation: `brandSpin 1.4s linear infinite reverse`,
        }}
      />
      <Box
        component="img"
        src={`${CONFIG.site.basePath}/logo/logo-icon.svg`}
        alt=""
        sx={{ position: 'absolute', top: '50%', left: '50%', width: icon, height: icon, transform: 'translate(-50%, -50%)' }}
      />
    </Box>
  );
}
