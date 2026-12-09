import type { ButtonProps } from '@mui/material/Button';

import Button from '@mui/material/Button';

import { useRouter } from 'src/routes/hooks';
import { paths } from 'src/routes/paths';

import { useAuthContext } from 'src/auth/auth-context';

// ----------------------------------------------------------------------

type Props = ButtonProps & { onClose?: () => void };

export function SignOutButton({ onClose, ...other }: Props) {
  const router = useRouter();
  const { signOut } = useAuthContext();

  const handleLogout = () => {
    signOut();
    onClose?.();
    router.replace(paths.auth.signIn);
  };

  return (
    <Button fullWidth variant="soft" size="large" color="error" onClick={handleLogout} {...other}>
      Sair
    </Button>
  );
}
