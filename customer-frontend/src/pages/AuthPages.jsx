import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../lib/api';
import { useAuthStore } from '../stores/authStore';
import { useCartStore } from '../stores/cartStore';
import PasswordInput from '../components/common/PasswordInput';

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  mobile: z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number'),
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

function resolvePostAuthRedirect(searchParams) {
  const raw = searchParams.get('redirect') || '';
  if (raw.startsWith('/') && !raw.startsWith('//')) {
    return raw;
  }
  return '/account';
}

export function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const rawRedirect = searchParams.get('redirect');
  const redirect = resolvePostAuthRedirect(searchParams);
  const redirectQuery = rawRedirect ? `?redirect=${encodeURIComponent(rawRedirect)}` : '';
  const setSession = useAuthStore((s) => s.setSession);
  const syncGuestToUser = useCartStore((s) => s.syncGuestToUser);
  const [unlockInputs, setUnlockInputs] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values) => {
    try {
      const res = await api.post('/v1/auth/login', values);
      const { user, accessToken, refreshToken } = res.data.data;
      setSession(user, accessToken, refreshToken);
      await syncGuestToUser();
      toast.success(`Welcome back, ${user.name.split(' ')[0]}`);
      navigate(redirect, { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <>
      <Helmet>
        <title>Sign In — ORGION</title>
      </Helmet>
      <div className="mx-auto max-w-md px-4 sm:px-6 pt-4 sm:pt-8 pb-10 sm:pb-16">
        <div className="luxury-card p-5 sm:p-8">
          <span className="label-micro">Welcome Back</span>
          <h1 className="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-primary-dark">Sign In</h1>
          <p className="mt-1.5 text-xs sm:text-sm text-text-muted">
            Access your saved addresses, orders, and botanical rituals.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} autoComplete="off" className="mt-5 sm:mt-7 space-y-3 sm:space-y-4">
            <div>
              <label className="label-micro block mb-1.5">Email Address</label>
              <input
                type="email"
                autoComplete="email"
                readOnly={!unlockInputs}
                onFocus={() => setUnlockInputs(true)}
                placeholder="you@example.com"
                {...register('email')}
                className="input-field"
              />
              {errors.email && (
                <p className="mt-1 text-xs text-status-danger">{errors.email.message}</p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="label-micro">Password</label>
                <Link to={`/forgot-password${redirectQuery}`} className="text-xs text-primary hover:underline">
                  Forgot password?
                </Link>
              </div>
              <PasswordInput
                autoComplete="new-password"
                readOnly={!unlockInputs}
                onFocus={() => setUnlockInputs(true)}
                placeholder="Enter password"
                {...register('password')}
              />
              {errors.password && (
                <p className="mt-1 text-xs text-status-danger">{errors.password.message}</p>
              )}
            </div>

            <button type="submit" disabled={isSubmitting} className="btn-primary w-full mt-2">
              {isSubmitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-text-muted">
            New to ORGION?{' '}
            <Link
              to={`/register${redirectQuery}`}
              className="font-medium text-primary hover:underline"
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </>
  );
}

export function RegisterPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const rawRedirect = searchParams.get('redirect');
  const redirect = resolvePostAuthRedirect(searchParams);
  const redirectQuery = rawRedirect ? `?redirect=${encodeURIComponent(rawRedirect)}` : '';
  const setSession = useAuthStore((s) => s.setSession);
  const syncGuestToUser = useCartStore((s) => s.syncGuestToUser);
  const [unlockInputs, setUnlockInputs] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', mobile: '', email: '', password: '' },
  });

  const onSubmit = async (values) => {
    try {
      const res = await api.post('/v1/auth/register', values);
      const { user, accessToken, refreshToken } = res.data.data;
      setSession(user, accessToken, refreshToken);
      await syncGuestToUser();
      toast.success('Account created! Welcome to ORGION.');
      navigate(redirect, { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <>
      <Helmet>
        <title>Create Account — ORGION</title>
      </Helmet>
      <div className="mx-auto max-w-md px-4 sm:px-6 pt-4 sm:pt-8 pb-10 sm:pb-16">
        <div className="luxury-card p-5 sm:p-8">
          <span className="label-micro">Join ORGION</span>
          <h1 className="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-primary-dark">Create Account</h1>
          <p className="mt-1.5 text-xs sm:text-sm text-text-muted">
            Required for order updates, ST Courier tracking, and invoices.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} autoComplete="off" className="mt-5 sm:mt-7 space-y-3 sm:space-y-4">
            <div>
              <label className="label-micro block mb-1.5">Full Name</label>
              <input
                {...register('name')}
                autoComplete="off"
                readOnly={!unlockInputs}
                onFocus={() => setUnlockInputs(true)}
                placeholder="Enter your full name"
                className="input-field"
              />
              {errors.name && (
                <p className="mt-1 text-xs text-status-danger">{errors.name.message}</p>
              )}
            </div>

            <div>
              <label className="label-micro block mb-1.5">Mobile Number (10 digits)</label>
              <input
                type="tel"
                maxLength={10}
                autoComplete="off"
                readOnly={!unlockInputs}
                onFocus={() => setUnlockInputs(true)}
                {...register('mobile')}
                placeholder="Enter 10-digit mobile number"
                className="input-field"
              />
              {errors.mobile && (
                <p className="mt-1 text-xs text-status-danger">{errors.mobile.message}</p>
              )}
            </div>

            <div>
              <label className="label-micro block mb-1.5">Email Address</label>
              <input
                type="email"
                autoComplete="off"
                readOnly={!unlockInputs}
                onFocus={() => setUnlockInputs(true)}
                {...register('email')}
                placeholder="Enter your email address"
                className="input-field"
              />
              {errors.email && (
                <p className="mt-1 text-xs text-status-danger">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label className="label-micro block mb-1.5">Password (min 8 chars)</label>
              <PasswordInput
                autoComplete="new-password"
                readOnly={!unlockInputs}
                onFocus={() => setUnlockInputs(true)}
                placeholder="Create a password"
                {...register('password')}
              />
              {errors.password && (
                <p className="mt-1 text-xs text-status-danger">{errors.password.message}</p>
              )}
            </div>

            <button type="submit" disabled={isSubmitting} className="btn-primary w-full mt-2">
              {isSubmitting ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-text-muted">
            Already have an account?{' '}
            <Link to={`/login${redirectQuery}`} className="font-medium text-primary hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </>
  );
}

export function ForgotPasswordPage() {
  const [searchParams] = useSearchParams();
  const rawRedirect = searchParams.get('redirect');
  const redirectQuery = rawRedirect ? `?redirect=${encodeURIComponent(rawRedirect)}` : '';
  const [email, setEmail] = useState('');
  const [sentEmail, setSentEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRequestReset = async (e) => {
    e.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) {
      toast.error('Please enter your email address');
      return;
    }

    setLoading(true);
    try {
      await api.post('/v1/auth/forgot-password', { email: normalizedEmail });
      toast.success('If an account exists with this email, a reset link has been sent.');
      setSentEmail(normalizedEmail);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Forgot Password — ORGION</title>
      </Helmet>
      <div className="mx-auto max-w-md px-4 sm:px-6 pt-4 sm:pt-8 pb-10 sm:pb-16">
        <div className="luxury-card p-5 sm:p-8">
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-primary-dark">
            {sentEmail ? 'Check Your Email' : 'Forgot Password'}
          </h1>

          {!sentEmail ? (
            <form onSubmit={handleRequestReset} className="mt-5 space-y-4">
              <p className="text-sm text-text-muted">
                Enter your registered email address and we&apos;ll send you a link to set a new
                password.
              </p>
              <div>
                <label className="label-micro block mb-1.5">Email Address</label>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field"
                  placeholder="you@example.com"
                />
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? 'Sending Reset Link...' : 'Send Reset Link'}
              </button>
              <p className="text-center text-sm text-text-muted pt-1">
                Remembered your password?{' '}
                <Link to={`/login${redirectQuery}`} className="text-primary font-medium hover:underline">
                  Back to Sign In
                </Link>
              </p>
            </form>
          ) : (
            <div className="mt-5 space-y-4">
              <p className="text-sm text-text-muted">
                If an account exists for{' '}
                <span className="font-medium text-text-dark">{sentEmail}</span>, we&apos;ve sent a
                password reset link. The link expires in 30 minutes.
              </p>
              <p className="text-xs text-text-muted">
                Didn&apos;t see the email? Check your spam folder or try sending another link.
              </p>
              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setSentEmail('')}
                  className="btn-primary w-full"
                >
                  Use Another Email
                </button>
                <Link
                  to={`/login${redirectQuery}`}
                  className="block text-center text-sm text-primary font-medium hover:underline py-1"
                >
                  Back to Sign In
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export function ResetPasswordPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = (searchParams.get('token') || '').trim();

  const [checking, setChecking] = useState(Boolean(token));
  const [tokenValid, setTokenValid] = useState(false);
  const [tokenError, setTokenError] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!token) {
      setChecking(false);
      setTokenValid(false);
      setTokenError('Missing reset token. Please request a new password reset link.');
      return;
    }

    let cancelled = false;
    setChecking(true);
    api
      .get('/v1/auth/reset-password/verify', { params: { token } })
      .then(() => {
        if (!cancelled) {
          setTokenValid(true);
          setTokenError('');
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setTokenValid(false);
          setTokenError(getErrorMessage(err));
        }
      })
      .finally(() => {
        if (!cancelled) setChecking(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  const handleReset = async (e) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/v1/auth/reset-password', { token, newPassword });
      toast.success('Password updated! Please sign in with your new password.');
      navigate('/login', { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Set New Password — ORGION</title>
      </Helmet>
      <div className="mx-auto max-w-md px-4 sm:px-6 pt-4 sm:pt-8 pb-10 sm:pb-16">
        <div className="luxury-card p-5 sm:p-8">
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-primary-dark">
            Set New Password
          </h1>

          {checking ? (
            <p className="mt-4 text-sm text-text-muted">Verifying your reset link...</p>
          ) : !tokenValid ? (
            <div className="mt-5 space-y-4">
              <p className="text-sm text-status-danger">
                {tokenError || 'This password reset link is invalid or has expired.'}
              </p>
              <Link
                to="/forgot-password"
                className="btn-primary w-full inline-flex items-center justify-center"
              >
                Request New Reset Link
              </Link>
              <Link
                to="/login"
                className="block text-center text-sm text-primary font-medium hover:underline py-1"
              >
                Back to Sign In
              </Link>
            </div>
          ) : (
            <form onSubmit={handleReset} className="mt-5 space-y-4">
              <p className="text-sm text-text-muted">
                Choose a new password of at least 8 characters for your account.
              </p>
              <div>
                <label className="label-micro block mb-1.5">New Password</label>
                <PasswordInput
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="At least 8 characters"
                />
              </div>
              <div>
                <label className="label-micro block mb-1.5">Confirm New Password</label>
                <PasswordInput
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your new password"
                />
              </div>
              <button type="submit" disabled={submitting} className="btn-primary w-full">
                {submitting ? 'Updating Password...' : 'Set New Password'}
              </button>
            </form>
          )}
        </div>
      </div>
    </>
  );
}
