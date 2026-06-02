import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AppLayout } from '../components/layouts/app-layout';
import { AuthLayout } from '../components/layouts/auth-layout';
import { LoginPage } from '../pages/auth/login';
import { RegisterPage } from '../pages/auth/register';
import { DashboardPage } from '../pages/dashboard/index';
import { TasksPage } from '../pages/tasks/index';
import { CategoriesPage } from '../pages/categories/index';

import { ProtectedRoute } from './protected-route';

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <AuthLayout />,
    children: [{ index: true, element: <LoginPage /> }],
  },
  {
    path: '/register',
    element: <AuthLayout />,
    children: [{ index: true, element: <RegisterPage /> }],
  },
  {
    path: '/',
    element: <ProtectedRoute><AppLayout /></ProtectedRoute>,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'tasks', element: <TasksPage /> },
      { path: 'categories', element: <CategoriesPage /> },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);
