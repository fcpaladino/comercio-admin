import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

const staffOnly = ['/', '/empresas', '/reivindicacoes', '/publicidade', '/usuarios'];

const all = [
  { label: 'Painel', href: '/', icon: <Iconify icon="solar:home-angle-2-bold-duotone" /> },
  { label: 'Empresas', href: '/empresas', icon: <Iconify icon="solar:shop-2-bold-duotone" /> },
  { label: 'Reivindicações', href: '/reivindicacoes', icon: <Iconify icon="solar:shield-keyhole-bold-duotone" /> },
  { label: 'Publicidade', href: '/publicidade', icon: <Iconify icon="solar:eye-bold-duotone" /> },
  { label: 'Usuários', href: '/usuarios', icon: <Iconify icon="solar:users-group-rounded-bold-duotone" /> },
  { label: 'Perfil', href: '/perfil', icon: <Iconify icon="solar:user-id-bold" /> },
  { label: 'Segurança', href: '/seguranca', icon: <Iconify icon="solar:lock-password-bold-duotone" /> },
];

export const getAccountMenu = (isStaff: boolean) => (isStaff ? all : all.filter((i) => !staffOnly.includes(i.href)));
