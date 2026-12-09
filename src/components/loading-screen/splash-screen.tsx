import type { BoxProps } from '@mui/material/Box';

import Box from '@mui/material/Box';
import Portal from '@mui/material/Portal';

import { BrandSpinner } from './brand-spinner';

// ----------------------------------------------------------------------

type Props = BoxProps & {
  portal?: boolean;
};

// Full-screen loader (app start / session check), same look as the boot splash in index.html.
export function SplashScreen({ portal = true, sx, ...other }: Props) {
  const content = (
    <Box
      sx={{
        inset: 0,
        zIndex: 9998,
        display: 'flex',
        position: 'fixed',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2.5,
        background: 'radial-gradient(circle at 50% 40%, #12306B 0%, #0A1F44 65%)',
        ...sx,
      }}
      {...other}
    >
      <BrandSpinner />
      <Box component="span" sx={{ color: 'common.white', typography: 'subtitle2', fontWeight: 600 }}>
        Carregando...
      </Box>
    </Box>
  );

  if (portal) {
    return <Portal>{content}</Portal>;
  }

  return content;
}
