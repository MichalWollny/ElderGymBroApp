import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Button, TextField } from '@mui/material';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthProvider';
import { getPostLoginRoute, isOnboardingComplete } from '../data/onboarding';
import { AuthLayout, PasswordField } from '../assets/components/Cosmos';

function LoginForm() {
  const { isLoggedIn, userData, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // If already logged in, send straight to home or onboarding
  useEffect(() => {
    if (isLoggedIn) navigate(getPostLoginRoute(userData), { replace: true });
  }, [isLoggedIn, userData, navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      const { user, nextRoute } = await login({ email, password });
      if (isOnboardingComplete(user)) {
        toast.success('🎉 Welcome back. Happy grinding', { autoClose: 1000 });
      } else if (!user.gender && !user.fitnessLevel && !user.workoutAim) {
        toast.success('🏆 Successfully logged in! Welcome mortal');
      } else {
        toast.info('🚀 Finish your onboarding');
      }
      navigate(nextRoute, { replace: true });
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout title="Login">
      <form onSubmit={handleLogin}>
        <TextField
          fullWidth
          required
          type="email"
          label="Email"
          autoComplete="email"
          slotProps={{ htmlInput: { autoCorrect: 'off', autoCapitalize: 'none', spellCheck: false } }}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <PasswordField
          label="Password"
          name="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          show={showPassword}
          onToggleShow={() => setShowPassword(!showPassword)}
        />
        <Button
          type="submit"
          variant="contained"
          fullWidth
          disabled={submitting}
          sx={{ mt: 3, mb: 2, bgcolor: 'teal', color: 'white' }}>
          {submitting ? 'Logging in...' : 'Login'}
        </Button>
        <p className="mt-2 text-center text-xs text-slate-400">
          Not registered yet?{' '}
          <Link to="/register" className="text-teal-600 underline">
            Register here
          </Link>
        </p>
        <div className="mt-2 text-center text-xs">
          <Link to="/forgotpassword" className="text-teal-600 underline">
            Forgot Password?
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
}

export default LoginForm;
