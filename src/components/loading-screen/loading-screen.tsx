import type { BoxProps } from '@mui/material/Box';

import { useEffect } from 'react';

import Box from '@mui/material/Box';
import Portal from '@mui/material/Portal';

import { BrandSpinner } from './brand-spinner';
import { SplashScreen } from './splash-screen';

// ----------------------------------------------------------------------

// While the app is still booting (F5 / first visit), in-page loaders keep showing the
// dark full-screen splash so the user sees a single loading screen instead of two.
// Once the first page has finished loading, later route changes use the compact spinner.
let bootDone = false;
let bootLoaders = 0;

function useBootLoader(active: boolean) {
  useEffect(() => {
    if (!active) return undefined;
    bootLoaders += 1;
    return () => {
      bootLoaders -= 1;
      // Defer: the next Suspense level may mount its loader in the same commit.
      setTimeout(() => {
        if (bootLoaders === 0) bootDone = true;
      }, 0);
    };
  }, [active]);
}

type Props = BoxProps & {
  portal?: boolean;
};

// In-page loader (route changes inside the panel): compact spinner, no full-screen background.
export function LoadingScreen({ portal, sx, ...other }: Props) {
  const booting = !bootDone;
  useBootLoader(booting);

  if (booting) {
    return <SplashScreen />;
  }

  const content = (
    <Box
      sx={{
        px: 5,
        py: 10,
        width: 1,
        flexGrow: 1,
        minHeight: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        ...sx,
      }}
      {...other}
    >
      <BrandSpinner size={56} />
    </Box>
  );

  if (portal) {
    return <Portal>{content}</Portal>;
  }

  return content;
}
