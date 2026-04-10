import { Navigate, Route, Routes } from "react-router-dom";

import RequireAuth from "../components/RequireAuth";
import useAuth from "../context/useAuth.js";

import AdminLayout from "../layouts/AdminLayout";
import StudentLayout from "../layouts/StudentLayout";

import Login from "../pages/Login";
import Register from "../pages/Register";
import Unauthorized from "../pages/Unauthorized";

import AdminDashboard from "../pages/AdminDashboard";
import AdminProjects from "../pages/AdminProjects.jsx";
import AdminGroups from "../pages/AdminGroups.jsx";
import AdminTasks from "../pages/AdminTasks.jsx";
import AdminMilestones from "../pages/AdminMilestones.jsx";
import AdminSubmissions from "../pages/AdminSubmissions.jsx";
import AdminNotifications from "../pages/AdminNotifications.jsx";

import StudentProject from "../pages/StudentProject.jsx";
import StudentGroup from "../pages/StudentGroup.jsx";
import StudentTasks from "../pages/StudentTasks.jsx";
import StudentMilestones from "../pages/StudentMilestones.jsx";
import StudentSubmission from "../pages/StudentSubmission.jsx";
import StudentNotifications from "../pages/StudentNotifications.jsx";

export default function AppRoutes() {
  const { user } = useAuth();

  const defaultRoute =
    user?.role === "ADMIN"
      ? "/admin/dashboard"
      : user?.role === "STUDENT"
        ? "/student/dashboard"
        : "/login";

  return (
    <Routes>
      <Route path="/" element={<Navigate to={defaultRoute} replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/unauthorized" element={<Unauthorized />} />

      <Route
        path="/admin"
        element={
          <RequireAuth allowRoles={["ADMIN"]}>
            <AdminLayout />
          </RequireAuth>
        }
      >
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="projects" element={<AdminProjects />} />
        <Route path="projects/new" element={<AdminProjects />} />
        <Route path="projects/:id" element={<AdminProjects />} />
        <Route path="groups" element={<AdminGroups />} />
        <Route path="tasks" element={<AdminTasks />} />
        <Route path="milestones" element={<AdminMilestones />} />
        <Route path="submissions" element={<AdminSubmissions />} />
        <Route path="notifications" element={<AdminNotifications />} />
      </Route>

      <Route
        path="/student"
        element={
          <RequireAuth allowRoles={["STUDENT"]}>
            <StudentLayout />
          </RequireAuth>
        }
      >
        <Route path="dashboard" element={<Navigate to="/student/project" replace />} />
        <Route path="project" element={<StudentProject />} />
        <Route path="group" element={<StudentGroup />} />
        <Route path="tasks" element={<StudentTasks />} />
        <Route path="milestones" element={<StudentMilestones />} />
        <Route path="submission" element={<StudentSubmission />} />
        <Route path="notifications" element={<StudentNotifications />} />
      </Route>

      <Route path="*" element={<Navigate to={defaultRoute} replace />} />
    </Routes>
  );
}

