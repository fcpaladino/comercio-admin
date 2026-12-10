import { lazy, Suspense } from 'react';
import { Outlet, Navigate, useRoutes } from 'react-router-dom';

import { AuthGuard } from 'src/auth/auth-guard';
import { DashboardLayout } from 'src/layouts/dashboard';

import { LoadingScreen } from 'src/components/loading-screen';

import { paths } from '../paths';

// ----------------------------------------------------------------------

const LoginPage = lazy(() => import('src/pages/login'));
const DashboardPage = lazy(() => import('src/pages/dashboard'));
const CompaniesPage = lazy(() => import('src/pages/companies'));
const CompanyEditPage = lazy(() => import('src/pages/company-edit'));
const AdsPage = lazy(() => import('src/pages/ads'));
const ClaimsPage = lazy(() => import('src/pages/claims'));

export function Router() {
  return useRoutes([
    { path: paths.auth.signIn, element: <Suspense fallback={<LoadingScreen />}><LoginPage /></Suspense> },
    {
      element: (
        <AuthGuard>
          <DashboardLayout>
            <Suspense fallback={<LoadingScreen />}>
              <Outlet />
            </Suspense>
          </DashboardLayout>
        </AuthGuard>
      ),
      children: [
        { path: '/', element: <DashboardPage /> },
        { path: paths.company.list, element: <CompaniesPage /> },
        { path: `${paths.company.root}/${paths.company.editPath}`, element: <CompanyEditPage /> },
        { path: paths.claim.list, element: <ClaimsPage /> },
        { path: paths.ads.root, element: <AdsPage /> },
      ],
    },
    { path: '*', element: <Navigate to="/" replace /> },
  ]);
}
