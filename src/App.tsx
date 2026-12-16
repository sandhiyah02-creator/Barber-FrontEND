import type { ReactNode } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "./redux/store";
import type { PortalRole } from "./types/user.types";

import CustomerLayout from "./layouts/CustomerLayout";
import BarberLayout from "./layouts/BarberLayout";
import AdminLayout from "./layouts/AdminLayout";

import Dashboard from "./pages/customer/Dashboard";
import Services from "./pages/customer/Services";
import Barbers from "./pages/customer/Barbers";
import Booking from "./pages/customer/Booking";
import MyAppointments from "./pages/customer/MyAppointments";
import CustomerLogin from "./pages/customer/CustomerLogin";

import BarberDashboard from "./pages/barber/BarberDashboard";
import BarberAppointments from "./pages/barber/BarberAppointments";
import BarberProfile from "./pages/barber/BarberProfile";
import BarberAvailability from "./pages/barber/BarberAvailability";
import BarberLogin from "./pages/barber/BarberLogin";

import AdminDashboard from "./pages/admin/AdminDashboard";
import ManageBarbers from "./pages/admin/ManageBarbers";
import ManageCustomers from "./pages/admin/ManageCustomers";
import ManageServices from "./pages/admin/ManageServices";
import ManageAppointments from "./pages/admin/ManageAppointments";
import AdminLogin from "./pages/admin/AdminLogin";

interface RoleGuardProps {
  requiredRole: PortalRole;
  loginPath: string;
  layout: ReactNode;
  rootFallback?: ReactNode;
}

function RoleGuard({
  requiredRole,
  loginPath,
  layout,
  rootFallback,
}: RoleGuardProps) {
  const location = useLocation();
  const token = useSelector((state: RootState) => state.auth.token);
  const role = useSelector((state: RootState) => state.auth.session?.role);

  if (!token || role !== requiredRole) {
    if (rootFallback && location.pathname === "/") {
      return rootFallback;
    }
    return <Navigate to={loginPath} replace />;
  }

  return layout;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Login / Sign Up / Forgot Password Pages */}
        <Route path="/login" element={<CustomerLogin />} />
        <Route path="/signup" element={<CustomerLogin initialMode="signup" />} />
        <Route path="/register" element={<CustomerLogin initialMode="signup" />} />
        <Route
          path="/forgot-password"
          element={<CustomerLogin initialMode="forgot" />}
        />
        <Route path="/customer/login" element={<CustomerLogin />} />
        <Route path="/barber/login" element={<BarberLogin />} />
        <Route path="/admin/login" element={<AdminLogin />} />

        {/* Customer */}
        <Route
          element={
            <RoleGuard
              requiredRole="Customer"
              loginPath="/login"
              layout={<CustomerLayout />}
              rootFallback={<CustomerLogin />}
            />
          }
        >
          <Route path="/" element={<Dashboard />} />
          <Route path="/services" element={<Services />} />
          <Route path="/barbers" element={<Barbers />} />
          <Route path="/booking" element={<Booking />} />
          <Route path="/my-appointments" element={<MyAppointments />} />
        </Route>

        {/* Barber */}
        <Route
          element={
            <RoleGuard
              requiredRole="Barber"
              loginPath="/barber/login"
              layout={<BarberLayout />}
            />
          }
        >
          <Route path="/barber/dashboard" element={<BarberDashboard />} />
          <Route path="/barber/appointments" element={<BarberAppointments />} />
          <Route path="/barber/profile" element={<BarberProfile />} />
          <Route path="/barber/availability" element={<BarberAvailability />} />
        </Route>

        {/* Admin */}
        <Route
          element={
            <RoleGuard
              requiredRole="Admin"
              loginPath="/admin/login"
              layout={<AdminLayout />}
            />
          }
        >
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/barbers" element={<ManageBarbers />} />
          <Route path="/admin/customers" element={<ManageCustomers />} />
          <Route path="/admin/services" element={<ManageServices />} />
          <Route path="/admin/appointments" element={<ManageAppointments />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
