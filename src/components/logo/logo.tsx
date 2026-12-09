import type { BoxProps } from '@mui/material/Box';

import { forwardRef } from 'react';

import Box from '@mui/material/Box';

import { RouterLink } from 'src/routes/components';
import logoIcon from 'src/assets/logo-icon.svg';

import { logoClasses } from './classes';

// ----------------------------------------------------------------------

export type LogoProps = BoxProps & {
  href?: string;
  disableLink?: boolean;
  showText?: boolean;
};

export const Logo = forwardRef<HTMLDivElement, LogoProps>(
  ({ width = 48, height = 44, disableLink = false, className, href = '/', sx, showText = false, ...other }, ref) => (
    <Box
      ref={ref}
      component={RouterLink}
      href={href}
      width={width}
      height={height}
      className={logoClasses.root.concat(className ? ` ${className}` : '')}
      aria-label="logo"
      sx={{
        flexShrink: 0,
        display: 'inline-flex',
        verticalAlign: 'middle',
        ...(disableLink && { pointerEvents: 'none' }),
        ...sx,
      }}
      {...other}
    >
      <img src={logoIcon} alt="Comércio Local" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
    </Box>
  )
);
