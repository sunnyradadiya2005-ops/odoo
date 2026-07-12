import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './routes/ProtectedRoute';
import PublicOnlyRoute from './routes/PublicOnlyRoute';
import AppLayout from './layout/AppLayout';
import Login from './pages/Login/Login';
import Dashboard from './pages/Dashboard/Dashboard';
import Profile from './pages/Profile/Profile';
import NotFound from './pages/NotFound/NotFound';
import Vehicles from './pages/Vehicles/Vehicles';
import VehicleForm from './pages/Vehicles/VehicleForm';
import VehicleDetail from './pages/Vehicles/VehicleDetail';
import Drivers from './pages/Drivers/Drivers';
import DriverForm from './pages/Drivers/DriverForm';
import DriverDetail from './pages/Drivers/DriverDetail';
import Trips from './pages/Trips/Trips';
import TripForm from './pages/Trips/TripForm';
import TripDetail from './pages/Trips/TripDetail';
import Maintenance from './pages/Maintenance/Maintenance';
import MaintenanceForm from './pages/Maintenance/MaintenanceForm';
import MaintenanceDetail from './pages/Maintenance/MaintenanceDetail';
import FuelExpenses from './pages/FuelExpenses/FuelExpenses';
import Reports from './pages/Reports/Reports';
import Users from './pages/Users/Users';
import Settings from './pages/Settings/Settings';
import { getHomePathForRole } from './utils/navigation';

const HomeRedirect = () => {
  const { user, isAuthenticated, loading } = useAuth();
  if (loading) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Navigate to={getHomePathForRole(user.role)} replace />;
};

function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" element={<Login />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/vehicles" element={<Vehicles />} />
          <Route path="/vehicles/new" element={<VehicleForm />} />
          <Route path="/vehicles/:id" element={<VehicleDetail />} />
          <Route path="/vehicles/:id/edit" element={<VehicleForm />} />
          <Route path="/drivers" element={<Drivers />} />
          <Route path="/drivers/new" element={<DriverForm />} />
          <Route path="/drivers/:id" element={<DriverDetail />} />
          <Route path="/drivers/:id/edit" element={<DriverForm />} />
          <Route path="/trips" element={<Trips />} />
          <Route path="/trips/new" element={<TripForm />} />
          <Route path="/trips/:id" element={<TripDetail />} />
          <Route path="/trips/:id/edit" element={<TripForm />} />
          <Route path="/maintenance" element={<Maintenance />} />
          <Route path="/maintenance/new" element={<MaintenanceForm />} />
          <Route path="/maintenance/:id" element={<MaintenanceDetail />} />
          <Route path="/maintenance/:id/edit" element={<MaintenanceForm />} />
          <Route path="/fuel-expenses" element={<FuelExpenses />} />
          <Route path="/fuel" element={<Navigate to="/fuel-expenses" replace />} />
          <Route path="/expenses" element={<Navigate to="/fuel-expenses" replace />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/users" element={<Users />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/profile" element={<Profile />} />
        </Route>
      </Route>

      <Route path="/" element={<HomeRedirect />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}

export default App;
