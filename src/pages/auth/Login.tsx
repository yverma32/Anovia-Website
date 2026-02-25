import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { Mail, Eye, EyeOff } from 'lucide-react';
import { Button } from '../../components/common';
import { Input } from '../../components/common';
import { useAuth } from '../../hooks';
import { ROUTES } from '../../constants';
import toast from 'react-hot-toast';

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get('redirect') || ROUTES.HOME;
  const { login, loginWithGoogle, isAuthenticated } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectTo]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!email) newErrors.email = 'Email is required';
    if (!password) newErrors.password = 'Password is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      setIsLoading(true);
      await login(email, password);
      toast.success('Logged in successfully');
      navigate(redirectTo);
    } catch (error) {
      toast.error('Invalid email or password');
      console.error('Login error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setIsLoading(true);
      await loginWithGoogle();
      toast.success('Logged in successfully');
      navigate(redirectTo);
    } catch (error) {
      toast.error('Google login failed');
      console.error('Google login error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-primary-950 flex items-center justify-center px-4 py-12 relative overflow-hidden">
      {/* Ambient glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-125 h-125 rounded-full bg-accent-500/5 blur-3xl pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-linear-to-br from-accent-400 to-accent-600 mb-4" />
          <h1 className="font-serif text-3xl font-bold text-white">Welcome Back</h1>
          <p className="text-primary-400 mt-2 text-sm">Sign in to your Anovia account</p>
        </div>

        <div className="bg-primary-900/60 backdrop-blur-sm border border-primary-800/50 rounded-2xl p-8">
            <form onSubmit={handleLogin} className="space-y-5">
              <Input
                label="Email Address"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                error={errors.email}
                icon={<Mail size={18} />}
              />

              <div className="relative">
                <Input
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  error={errors.password}
                  icon={
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="hover:text-accent-400 transition-colors"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  }
                />
              </div>

              <Button variant="accent" size="lg" fullWidth isLoading={isLoading} type="submit">
                Sign In
              </Button>
            </form>

            <div className="my-6 flex items-center gap-4">
              <div className="flex-1 border-t border-primary-700/50" />
              <span className="text-xs text-primary-500 uppercase tracking-widest">or</span>
              <div className="flex-1 border-t border-primary-700/50" />
            </div>

            <Button
              variant="secondary"
              size="lg"
              fullWidth
              onClick={handleGoogleLogin}
              disabled={isLoading}
              className="!bg-primary-800/50 !border-primary-700 !text-primary-200 hover:!bg-primary-800 hover:!text-white"
            >
              Continue with Google
            </Button>

            <p className="mt-6 text-center text-primary-400 text-sm">
              Don't have an account?{' '}
              <Link to={ROUTES.AUTH.SIGNUP} className="text-accent-500 font-semibold hover:text-accent-400 transition-colors">
                Sign Up
              </Link>
            </p>

            <p className="mt-3 text-center text-xs text-primary-500">
              <a href="#forgot" className="text-accent-600 hover:text-accent-500 transition-colors">
                Forgot your password?
              </a>
            </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
