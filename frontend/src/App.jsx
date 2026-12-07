import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router';
import { Slide, ToastContainer, toast } from 'react-toastify';
import { backendReady } from './utils/api';
import LandingPage from './pages/LandingPage';
import Profile from './pages/Profile';
import StartYourJourney from './pages/onboarding/StartYourJourney';
import WhatsYourGoal from './pages/onboarding/WhatsYourGoal';
import SetYourGrind from './pages/onboarding/SetYourGrind';
import Workouts from './pages/Workouts';
import SetUp from './pages/onboarding/SetUp';
import Trophys from './pages/Trophys';
import ForgotPassword from './pages/ForgotPassword';
import BottomNav from './assets/components/BottomNav';
import LoginForm from './pages/LoginForm';
import NotFound from './pages/NotFound';
import Dashboard from './pages/Dashboard';
import GenderWar from './pages/onboarding/GenderWar';
import UserBar from './assets/components/UserBar';
import PrivateRoute from './utils/PrivateRoute';
import AccessDeniedPage from './pages/AccessDeniedPage';

// Code-split heavy route chunks (zxcvbn dictionaries, chart.js, confetti)
const RegisterForm = lazy(() => import('./pages/RegisterForm'));
const ProgressTracker = lazy(() => import('./pages/ProgressTracker'));
const UserWorkout = lazy(() => import('./pages/UserWorkout'));

function App() {
  const { pathname } = useLocation();
  const showUserBar = ['/home', '/workouts', '/trophys', '/progress'].includes(pathname);
  const showBottomNav = showUserBar || pathname === '/profile';

  // Tell the user while Render wakes up, but stay quiet if the backend answers right away
  useEffect(() => {
    const timer = setTimeout(
      () =>
        toast.promise(backendReady, {
          pending: '🐙 The server is waking from its slumber… this can take up to a minute',
          success: '⚡ The server is awake, you can log in or register now',
        }),
      1500,
    );
    backendReady.then(() => clearTimeout(timer));
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      {showBottomNav && <BottomNav />}
      {showUserBar && <UserBar />}
      <ToastContainer
        position="bottom-center"
        newestOnTop
        closeOnClick
        draggable
        pauseOnHover={false}
        theme="dark"
        transition={Slide}
      />
      <Suspense>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/register" element={<RegisterForm />} />
          <Route path="/login" element={<LoginForm />} />
          <Route path="/forgotpassword" element={<ForgotPassword />} />
          <Route path="/accessdenied" element={<AccessDeniedPage />} />

          <Route element={<PrivateRoute />}>
            <Route path="/home" element={<Dashboard />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/trophys" element={<Trophys />} />
            <Route path="/workouts" element={<Workouts />} />
            <Route path="/progress" element={<ProgressTracker />} />
            <Route path="/setup" element={<SetUp />} />
            <Route path="/startyourjourney" element={<StartYourJourney />} />
            <Route path="/whatsyourgoal" element={<WhatsYourGoal />} />
            <Route path="/setyourgrind" element={<SetYourGrind />} />
            <Route path="/gender" element={<GenderWar />} />
            <Route path="/userworkout" element={<UserWorkout />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </>
  );
}

export default App;
