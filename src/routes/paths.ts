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
  ads: { root: '/publicidade' },
  claim: {
    root: '/reivindicacoes',
    list: '/reivindicacoes',
  },
};
