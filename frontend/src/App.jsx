import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { MainLayout } from './components/layout/MainLayout';

// Home Landing Page
import { HomePage } from './pages/home/HomePage';

// Auth Pages
import { RoleLogin } from './pages/auth/RoleLogin';
import { Register } from './pages/auth/Register';

// Dashboard Pages
import { StudentDashboard } from './pages/dashboard/StudentDashboard';
import { StaffDashboard } from './pages/dashboard/StaffDashboard';
import { WardenDashboard } from './pages/dashboard/WardenDashboard';
import { AdminDashboard } from './pages/dashboard/AdminDashboard';

// Issue Management Pages
import { ReportIssue } from './pages/issues/ReportIssue';
import { MyComplaints } from './pages/my-complaints/MyComplaints';
import { IssueDetails } from './pages/issues/IssueDetails';
import { AllIssues } from './pages/issues/AllIssues';

// Other Modules
import { Departments } from './pages/departments/Departments';
import { Announcements } from './pages/announcements/Announcements';
import { Notifications } from './pages/notifications/Notifications';
import { Profile } from './pages/profile/Profile';
import { ManageUsers } from './pages/admin/ManageUsers';

export default function App() {
  const { user } = useAuth();

  // Helper to resolve dashboard destination based on user's verified role
  const getDefaultHome = () => {
    switch (user?.role) {
      case 'Staff':
        return '/staff-dashboard';
      case 'Warden':
        return '/warden-dashboard';
      case 'Admin':
        return '/admin-dashboard';
      case 'Student':
      default:
        return '/dashboard';
    }
  };

  return (
    <Routes>
      {/* 1. First: Public Landing Home Page asking "Who are you?" */}
      <Route path="/" element={<HomePage />} />

      {/* 2. Four Dedicated Role-Specific Login Experiences */}
      <Route path="/login" element={<Navigate to="/login/student" replace />} />
      <Route path="/login/admin" element={<RoleLogin targetRole="Admin" />} />
      <Route path="/login/staff" element={<RoleLogin targetRole="Staff" />} />
      <Route path="/login/warden" element={<RoleLogin targetRole="Warden" />} />
      <Route path="/login/student" element={<RoleLogin targetRole="Student" />} />

      {/* Student Self-Registration */}
      <Route path="/register" element={<Register />} />

      {/* 3. Protected Dashboard & Application Workspace */}
      <Route
        path="/app"
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to={getDefaultHome()} replace />} />
      </Route>

      {/* Sub-routes under MainLayout */}
      <Route
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        {/* Student-Authorized Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute allowedRoles={['Student']}>
              <StudentDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/issues/new"
          element={
            <ProtectedRoute allowedRoles={['Student', 'Admin']}>
              <ReportIssue />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-complaints"
          element={
            <ProtectedRoute allowedRoles={['Student']}>
              <MyComplaints />
            </ProtectedRoute>
          }
        />

        {/* Staff-Authorized Routes */}
        <Route
          path="/staff-dashboard"
          element={
            <ProtectedRoute allowedRoles={['Staff']}>
              <StaffDashboard />
            </ProtectedRoute>
          }
        />

        {/* Warden-Authorized Routes */}
        <Route
          path="/warden-dashboard"
          element={
            <ProtectedRoute allowedRoles={['Warden']}>
              <WardenDashboard />
            </ProtectedRoute>
          }
        />

        {/* Admin-Authorized Routes */}
        <Route
          path="/admin-dashboard"
          element={
            <ProtectedRoute allowedRoles={['Admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute allowedRoles={['Admin']}>
              <ManageUsers />
            </ProtectedRoute>
          }
        />

        {/* Shared Workspaces */}
        <Route
          path="/issues"
          element={
            <ProtectedRoute allowedRoles={['Staff', 'Warden', 'Admin']}>
              <AllIssues />
            </ProtectedRoute>
          }
        />
        <Route path="/issues/:id" element={<IssueDetails />} />
        <Route path="/departments" element={<Departments />} />
        <Route path="/announcements" element={<Announcements />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/profile" element={<Profile />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
