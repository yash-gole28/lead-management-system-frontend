import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from '../layouts/AppLayout';
import { LoadingState } from '../components/common/PageStates';
const Dashboard = lazy(() => import('../pages/DashboardPage'));
const Leads = lazy(() => import('../pages/LeadsPage'));
const Details = lazy(() => import('../pages/LeadDetailsPage'));
const Form = lazy(() => import('../pages/LeadFormPage'));
export default function AppRoutes() {
    return (
        <Suspense fallback={<LoadingState />}>
            <Routes>
                <Route element={<AppLayout />}>
                    <Route index element={<Navigate to="/dashboard" replace />} />
                    <Route path="dashboard" element={<Dashboard />} />
                    <Route path="leads" element={<Leads />} />
                    <Route path="leads/new" element={<Form key="create" mode="create" />} />
                    <Route path="leads/details" element={<Details />} />
                    <Route path="leads/edit" element={<Form key="edit" mode="edit" />} />
                    <Route path="*" element={<Navigate to="/dashboard" replace />} />
                </Route>
            </Routes>
        </Suspense>
    )
}
