import type { BoxProps } from '@mui/material/Box';

import Box from '@mui/material/Box';

import { RouterLink } from 'src/routes/components';

import { CONFIG } from 'src/config-global';

// ----------------------------------------------------------------------

/** Marca para a sidebar escura: ícone da loja + "Comércio" em branco e "Local" em laranja. */
export function BrandLogo({ sx, ...other }: BoxProps) {
  return (
    <Box
      component={RouterLink}
      href="/"
      aria-label="Comércio Local, início"
      sx={{ display: 'inline-flex', alignItems: 'center', gap: 1.25, textDecoration: 'none', ...sx }}
      {...other}
    >
      <Box
        component="img"
        src={`${CONFIG.site.basePath}/logo/logo-icon.svg`}
        alt=""
        sx={{ width: 48, height: 44, flexShrink: 0 }}
      />

      <Box sx={{ lineHeight: 1 }}>
        <Box
          component="span"
          sx={{ display: 'block', fontSize: 22, fontWeight: 800, letterSpacing: -0.5, color: 'common.white', lineHeight: 1 }}
        >
          Comércio
          <Box component="span" sx={{ color: '#FF7A00' }}>
            Local
          </Box>
        </Box>
        <Box
          component="span"
          sx={{ display: 'block', mt: 0.5, fontSize: 9.5, fontWeight: 700, letterSpacing: 1.6, color: 'rgba(255,255,255,0.7)', whiteSpace: 'nowrap' }}
        >
          PAINEL ADMINISTRATIVO
        </Box>
      </Box>
    </Box>
  );
}
