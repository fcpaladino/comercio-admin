import { lazy, Suspense } from 'react';
import { Outlet, Navigate, useRoutes } from 'react-router-dom';

import { AuthGuard, StaffGuard, Home } from 'src/auth/auth-guard';
import { DashboardLayout } from 'src/layouts/dashboard';

import { LoadingScreen } from 'src/components/loading-screen';

import { paths } from '../paths';

// ----------------------------------------------------------------------

const LoginPage = lazy(() => import('src/pages/login'));
const ForgotPasswordPage = lazy(() => import('src/pages/forgot-password'));
const ResetPasswordPage = lazy(() => import('src/pages/reset-password'));
const DashboardPage = lazy(() => import('src/pages/dashboard'));
const CompaniesPage = lazy(() => import('src/pages/companies'));
const CompanyEditPage = lazy(() => import('src/pages/company-edit'));
const AdsPage = lazy(() => import('src/pages/ads'));
const ProfilePage = lazy(() => import('src/pages/profile'));
const SecurityPage = lazy(() => import('src/pages/security'));
const UsersPage = lazy(() => import('src/pages/users'));
const UserEditPage = lazy(() => import('src/pages/user-edit'));
const MyCompaniesPage = lazy(() => import('src/pages/my-companies'));
const MyPropertiesPage = lazy(() => import('src/pages/my-properties'));
const ReportsPage = lazy(() => import('src/pages/reports'));
const MyPropertiesImportPage = lazy(() => import('src/pages/my-properties-import'));
const MyPropertyEditPage = lazy(() => import('src/pages/my-property-edit'));
const PropertiesPage = lazy(() => import('src/pages/properties'));
const ClaimsPage = lazy(() => import('src/pages/claims'));

export function Router() {
  return useRoutes([
    { path: paths.auth.signIn, element: <Suspense fallback={<LoadingScreen />}><LoginPage /></Suspense> },
    { path: '/esqueci-senha', element: <Suspense fallback={<LoadingScreen />}><ForgotPasswordPage /></Suspense> },
    { path: '/redefinir-senha', element: <Suspense fallback={<LoadingScreen />}><ResetPasswordPage /></Suspense> },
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
        { path: '/', element: <Home><DashboardPage /></Home> },
        { path: paths.company.list, element: <StaffGuard><CompaniesPage /></StaffGuard> },
        { path: `${paths.company.root}/${paths.company.editPath}`, element: <StaffGuard><CompanyEditPage /></StaffGuard> },
        { path: paths.claim.list, element: <StaffGuard><ClaimsPage /></StaffGuard> },
        { path: paths.ads.root, element: <StaffGuard><AdsPage /></StaffGuard> },
        { path: paths.properties.root, element: <StaffGuard><PropertiesPage /></StaffGuard> },
        { path: paths.properties.new, element: <StaffGuard><MyPropertyEditPage /></StaffGuard> },
        { path: `${paths.properties.root}/:id`, element: <StaffGuard><MyPropertyEditPage /></StaffGuard> },
        { path: paths.my.companies, element: <MyCompaniesPage /> },
        { path: paths.my.properties, element: <MyPropertiesPage /> },
        { path: paths.my.reports, element: <ReportsPage /> },
        { path: paths.reports, element: <StaffGuard><ReportsPage /></StaffGuard> },
        { path: paths.my.propertyImport, element: <MyPropertiesImportPage /> },
        { path: paths.my.propertyNew, element: <MyPropertyEditPage /> },
        { path: `${paths.my.properties}/:id`, element: <MyPropertyEditPage /> },
        { path: paths.account.profile, element: <ProfilePage /> },
        { path: paths.account.security, element: <SecurityPage /> },
        { path: paths.users.root, element: <StaffGuard><UsersPage /></StaffGuard> },
        { path: paths.users.new, element: <StaffGuard><UserEditPage /></StaffGuard> },
        { path: `${paths.users.root}/:id`, element: <StaffGuard><UserEditPage /></StaffGuard> },
      ],
    },
    { path: '*', element: <Navigate to="/" replace /> },
  ]);
}
