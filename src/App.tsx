import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import TeacherDashboard from "./pages/TeacherDashboard";
import StudyMaterials from "./pages/StudyMaterials";
import AIAssistant from "./pages/AIAssistant";
import Quizzes from "./pages/Quizzes";
import StudentCommunity from "./pages/StudentCommunity";
import Accessibility from "./pages/Accessibility";
import ExamMode from "./pages/ExamMode";
import StudyPlanner from "./pages/StudyPlanner";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />

        {/* Teacher-Only Routes */}
        <Route
          path="/teacher-dashboard"
          element={
            <ProtectedRoute allowedRole="teacher">
              <TeacherDashboard />
            </ProtectedRoute>
          }
        />

        {/* Student-Only Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute allowedRole="student">
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/study-materials"
          element={
            <ProtectedRoute allowedRole="student">
              <StudyMaterials />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ai-assistant"
          element={
            <ProtectedRoute allowedRole="student">
              <AIAssistant />
            </ProtectedRoute>
          }
        />
        <Route
          path="/quizzes"
          element={
            <ProtectedRoute allowedRole="student">
              <Quizzes />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student-community"
          element={
            <ProtectedRoute allowedRole="student">
              <StudentCommunity />
            </ProtectedRoute>
          }
        />
        <Route
          path="/accessibility"
          element={
            <ProtectedRoute allowedRole="student">
              <Accessibility />
            </ProtectedRoute>
          }
        />
        <Route
          path="/exam-mode"
          element={
            <ProtectedRoute allowedRole="student">
              <ExamMode />
            </ProtectedRoute>
          }
        />
        <Route
          path="/study-planner"
          element={
            <ProtectedRoute allowedRole="student">
              <StudyPlanner />
            </ProtectedRoute>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;