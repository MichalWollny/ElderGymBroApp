import { Navigate, Outlet } from 'react-router';
import { useAuth } from '../context/AuthProvider';

const PrivateRoute = () => {
  const { status } = useAuth();

  if (status === 'loading') return <div>Loading...</div>;
  if (status === 'logged_out') return <Navigate to="/login" replace />;
  if (status !== 'authenticated') return <Navigate to="/accessdenied" replace />;

  // Mobile-first app: on wide screens keep it a centred column
  return (
    <div className="mx-auto max-w-2xl">
      <Outlet />
    </div>
  );
};

export default PrivateRoute;
