import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './lib/auth';
import { RequireRole } from './components/RequireRole';
import { PatientLayout } from './components/PatientLayout';
import { PhysioLayout } from './components/PhysioLayout';
import { Login } from './pages/Login';
import { PatientHome } from './pages/PatientHome';
import { TodaysExercises } from './pages/TodaysExercises';
import { CameraSession } from './pages/CameraSession';
import { SessionReport } from './pages/SessionReport';
import { ExerciseHistory } from './pages/ExerciseHistory';
import { Profile } from './pages/Profile';
import { PhysioPatients } from './pages/PhysioPatients';
import { PhysioPatientDetail } from './pages/PhysioPatientDetail';
import { PhysioAssign } from './pages/PhysioAssign';

function Root() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'patient' ? '/patient' : '/physio'} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Root />} />
      <Route path="/login" element={<Login />} />

      {/* Full-screen camera session — no chrome/nav */}
      <Route
        path="/patient/session/:prescriptionId"
        element={
          <RequireRole role="patient">
            <CameraSession />
          </RequireRole>
        }
      />
      <Route
        path="/patient/report"
        element={
          <RequireRole role="patient">
            <SessionReport />
          </RequireRole>
        }
      />

      <Route
        path="/patient"
        element={
          <RequireRole role="patient">
            <PatientLayout />
          </RequireRole>
        }
      >
        <Route index element={<PatientHome />} />
        <Route path="exercises" element={<TodaysExercises />} />
        <Route path="history" element={<ExerciseHistory />} />
        <Route path="profile" element={<Profile />} />
      </Route>

      <Route
        path="/physio"
        element={
          <RequireRole role="physio">
            <PhysioLayout />
          </RequireRole>
        }
      >
        <Route index element={<PhysioPatients />} />
        <Route path="patient/:patientId" element={<PhysioPatientDetail />} />
        <Route path="assign" element={<PhysioAssign />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
