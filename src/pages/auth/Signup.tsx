import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { Mail, User, Eye, EyeOff } from 'lucide-react';
import { Button } from '../../components/common';
import { Input } from '../../components/common';
import { useAuth } from '../../hooks';
import { ROUTES } from '../../constants';
import toast from 'react-hot-toast';

const SignupPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get('redirect') || ROUTES.HOME;
  const { signup, isAuthenticated } = useAuth();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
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

    if (!displayName) newErrors.displayName = 'Name is required';
    if (!email) newErrors.email = 'Email is required';
    if (!password) newErrors.password = 'Password is required';
    if (password.length < 8) newErrors.password = 'Password must be at least 8 characters';
    if (password !== confirmPassword) newErrors.confirmPassword = 'Passwords do not match';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      setIsLoading(true);
      await signup(email, password, displayName);
      toast.success('Account created successfully');
      navigate(redirectTo);
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : 'Failed to create account');
      console.error('Signup error:', error);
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
          <h1 className="font-serif text-3xl font-bold text-white">Create Account</h1>
          <p className="text-primary-400 mt-2 text-sm">Join Anovia for exclusive offers</p>
        </div>

        <div className="bg-primary-900/60 backdrop-blur-sm border border-primary-800/50 rounded-2xl p-8">
            <form onSubmit={handleSignup} className="space-y-5">
              <Input
                label="Full Name"
                type="text"
                placeholder="John Doe"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                error={errors.displayName}
                icon={<User size={18} />}
              />

              <Input
                label="Email Address"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                error={errors.email}
                icon={<Mail size={18} />}
              />

              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                error={errors.password}
                helpText="At least 8 characters"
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

              <Input
                label="Confirm Password"
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                error={errors.confirmPassword}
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

              <Button variant="accent" size="lg" fullWidth isLoading={isLoading} type="submit">
                Create Account
              </Button>
            </form>

            <p className="mt-6 text-center text-primary-400 text-sm">
              Already have an account?{' '}
              <Link to={ROUTES.AUTH.LOGIN} className="text-accent-500 font-semibold hover:text-accent-400 transition-colors">
                Sign In
              </Link>
            </p>

            <p className="mt-3 text-center text-[11px] text-primary-600">
              By signing up, you agree to our Terms of Service and Privacy Policy
            </p>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;
