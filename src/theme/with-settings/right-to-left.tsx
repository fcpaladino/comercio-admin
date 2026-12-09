import { useEffect } from 'react';

import type { ThemeDirection } from '../types';

// ----------------------------------------------------------------------

type RTLProps = {
  children: React.ReactNode;
  direction: ThemeDirection;
};

export function RTL({ children, direction }: RTLProps) {
  useEffect(() => {
    document.dir = direction;
  }, [direction]);

  return <>{children}</>;
}
