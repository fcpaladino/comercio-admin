import type { ButtonBaseProps } from '@mui/material/ButtonBase';

import Box from '@mui/material/Box';
import Avatar from '@mui/material/Avatar';
import ButtonBase from '@mui/material/ButtonBase';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

export type AccountButtonProps = ButtonBaseProps & {
  open: boolean;
  photoURL: string;
  displayName: string;
  roleLabel?: string;
};

// Header account trigger: avatar + name + role + chevron (avatar only on small screens).
export function AccountButton({ open, photoURL, displayName, roleLabel, sx, ...other }: AccountButtonProps) {
  const name = displayName || 'Minha conta';

  return (
    <ButtonBase
      aria-label="Abrir minha conta"
      sx={{
        gap: 1.25,
        py: 0.5,
        pl: 0.5,
        pr: { xs: 0.5, sm: 1 },
        borderRadius: 99,
        textAlign: 'left',
        transition: 'background-color 150ms',
        '&:hover': { bgcolor: 'action.hover' },
        ...sx,
      }}
      {...other}
    >
      <Avatar
        src={photoURL}
        alt={name}
        sx={{ width: 38, height: 38, bgcolor: '#FF7A00', color: 'common.white', fontWeight: 700, fontSize: 16 }}
      >
        {name.charAt(0).toUpperCase()}
      </Avatar>

      <Box sx={{ display: { xs: 'none', sm: 'block' }, minWidth: 0, maxWidth: 180 }}>
        <Box
          component="span"
          sx={{ display: 'block', typography: 'subtitle2', fontWeight: 700, lineHeight: 1.3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
        >
          {name}
        </Box>
        {roleLabel && (
          <Box component="span" sx={{ display: 'block', typography: 'caption', color: 'text.secondary', lineHeight: 1.3 }}>
            {roleLabel}
          </Box>
        )}
      </Box>

      <Iconify
        icon="eva:arrow-ios-downward-fill"
        width={18}
        sx={{
          display: { xs: 'none', sm: 'block' },
          color: 'text.secondary',
          transition: 'transform 150ms',
          transform: open ? 'rotate(180deg)' : 'none',
        }}
      />
    </ButtonBase>
  );
}
