const ROOTS = {
  AUTH: '/login',
  DASHBOARD: '/',
};

export const paths = {
  auth: { signIn: ROOTS.AUTH },
  dashboard: { root: ROOTS.DASHBOARD },
  company: {
    root: '/empresas',
    list: '/empresas',
    edit: (id: number | string) => `/empresas/${id}`,
    editPath: ':id',
  },
  account: { profile: '/perfil', security: '/seguranca' },
  users: { root: '/usuarios', new: '/usuarios/novo', edit: (id: number | string) => `/usuarios/${id}` },
  my: {
    companies: '/minha-empresa',
    properties: '/meus-imoveis',
    propertyNew: '/meus-imoveis/novo',
    propertyImport: '/meus-imoveis/importar',
    reports: '/meus-relatorios',
    propertyEdit: (id: number | string) => `/meus-imoveis/${id}`,
  },
  reports: '/relatorios',
  properties: { root: '/imoveis', new: '/imoveis/novo', edit: (id: number | string) => `/imoveis/${id}` },
  ads: { root: '/publicidade' },
  claim: {
    root: '/reivindicacoes',
    list: '/reivindicacoes',
  },
};
