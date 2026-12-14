import { SvgColor } from 'src/components/svg-color';
import { CONFIG } from 'src/config-global';

import { paths } from 'src/routes/paths';

// ----------------------------------------------------------------------

const icon = (name: string) => <SvgColor src={`${CONFIG.site.basePath}/assets/icons/navbar/${name}.svg`} />;

export function getNavData(isStaff = true) {
  if (!isStaff) {
    return [
      {
        subheader: 'MINHA ÁREA',
        items: [
          { title: 'Meus imóveis', path: paths.my.properties, icon: icon('ic-product') },
          { title: 'Minha empresa', path: paths.my.companies, icon: icon('ic-ecommerce') },
          { title: 'Relatórios', path: paths.my.reports, icon: icon('ic-analytics') },
        ],
      },
      {
        subheader: 'CONTA',
        items: [{ title: 'Perfil e minha página', path: paths.account.profile, icon: icon('ic-user') }],
      },
    ];
  }
  return [
    {
      subheader: 'GERAL',
      items: [
        { title: 'Painel', path: paths.dashboard.root, icon: icon('ic-analytics') },
        { title: 'Relatórios de acesso', path: paths.reports, icon: icon('ic-job') },
      ],
    },
    {
      subheader: 'DIRETÓRIO',
      items: [
        { title: 'Empresas', path: paths.company.list, icon: icon('ic-ecommerce') },
        { title: 'Reivindicações', path: paths.claim.list, icon: icon('ic-lock') },
      ],
    },
    {
      subheader: 'ADMINISTRAÇÃO',
      items: [
        { title: 'Usuários', path: paths.users.root, icon: icon('ic-user') },
        { title: 'Imóveis', path: paths.properties.root, icon: icon('ic-product') },
      ],
    },
    {
      subheader: 'CONTA',
      items: [{ title: 'Perfil e minha página', path: paths.account.profile, icon: icon('ic-user') }],
    },
    {
      subheader: 'MONETIZAÇÃO',
      items: [{ title: 'Publicidade', path: paths.ads.root, icon: icon('ic-banking') }],
    },
  ];
}
