import { Link } from 'react-router';
import { Button } from '@mui/material';
import cthulupassword from '../assets/images/cthulupassword.avif';
import { useRedirectIfLoggedIn } from '../context/AuthProvider';
import { BackLink } from '../assets/components/Navigation';

function ForgotPassword() {
  useRedirectIfLoggedIn();

  return (
    <div className="min-h-screen bg-gray-950 text-gray-200">
      <BackLink to="/login" className="bg-gray-900" />
      <div className="mt-2 flex flex-row justify-center">
        <h1 className="font-cthulhumbus p-2 text-center text-3xl/tight font-medium text-teal-800 sm:text-3xl/9 md:text-4xl/10">
          Forgot Password
        </h1>
      </div>
      <div className="mx-auto mt-6 flex max-w-md flex-col place-items-center px-4 text-center">
        <p className="font-cthulhumbus text-xl md:text-4xl">Password Reset Unavailable</p>
        <img src={cthulupassword} alt="Cthulu Forgot Password" className="mt-4 size-72" />
        <p className="mt-4 text-sm font-light tracking-wide text-slate-300">
          Self-service password reset emails aren&apos;t set up yet. If you lost access to your account, please create a
          new one or reach out to the app maintainers.
        </p>
        <div className="mt-6 flex gap-3">
          <Button component={Link} to="/login" variant="outlined" sx={{ color: 'teal', borderColor: 'teal' }}>
            Back to Login
          </Button>
          <Button component={Link} to="/register" variant="contained" sx={{ bgcolor: 'teal', color: 'white' }}>
            Register New Account
          </Button>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;
