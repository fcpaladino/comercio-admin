import { SvgColor } from 'src/components/svg-color';
import { CONFIG } from 'src/config-global';

import { paths } from 'src/routes/paths';

// ----------------------------------------------------------------------

const icon = (name: string) => <SvgColor src={`${CONFIG.site.basePath}/assets/icons/navbar/${name}.svg`} />;

export function getNavData() {
  return [
    {
      subheader: 'GERAL',
      items: [{ title: 'Painel', path: paths.dashboard.root, icon: icon('ic-analytics') }],
    },
    {
      subheader: 'DIRETÓRIO',
      items: [
        { title: 'Empresas', path: paths.company.list, icon: icon('ic-ecommerce') },
        { title: 'Reivindicações', path: paths.claim.list, icon: icon('ic-lock') },
      ],
    },
    {
      subheader: 'MONETIZAÇÃO',
      items: [{ title: 'Publicidade', path: paths.ads.root, icon: icon('ic-banking') }],
    },
  ];
}
