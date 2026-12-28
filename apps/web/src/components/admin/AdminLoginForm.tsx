'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff } from 'lucide-react';
import { Button, Card, FormField, Skeleton } from '@/components/ui';
import { adminFetch } from './adminApi';
import { safeNextPath, setAdminHint } from './adminAuth';

export interface AdminLoginFormProps {
  nextParam?: string;
}

export function AdminLoginForm({ nextParam }: AdminLoginFormProps) {
  const router = useRouter();
  const target = safeNextPath(nextParam);

  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    adminFetch<{ email: string }>('/api/admin/me')
      .then(() => {
        if (!active) return;
        setAdminHint();
        router.replace(target);
      })
      .catch(() => {
        if (!active) return;
        setChecking(false);
      });
    return () => {
      active = false;
    };
  }, [router, target]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await adminFetch<{ email: string; rememberMe: boolean }>('/api/admin/login', {
        method: 'POST',
        body: JSON.stringify({ email, password, rememberMe }),
      });
      setAdminHint();
      router.replace(target);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Email or password is incorrect.',
      );
      setBusy(false);
    }
  }

  if (checking) {
    return (
      <div className="container-studio flex min-h-screen items-center justify-center py-12">
        <div className="w-full max-w-md space-y-4">
          <Skeleton variant="heading" />
          <Skeleton variant="line" className="h-12" />
          <Skeleton variant="line" className="h-12" />
        </div>
      </div>
    );
  }

  return (
    <div className="container-studio flex min-h-screen items-center justify-center py-12">
      <Card tone="white" padding="lg" elevated className="w-full max-w-md space-y-6">
        <div className="space-y-2">
          <p className="text-xs font-semibold tracking-[0.12em] uppercase text-bronze-deep">
            Studio admin
          </p>
          <h1 className="font-serif text-[2.25rem] leading-tight text-espresso">Sign in</h1>
          <p className="text-sm text-espresso-muted">
            Admin accounts only. Manage photos, enquiries, prices, classes, and studio details.
          </p>
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-[var(--radius-control)] border border-error/40 bg-error-bg px-4 py-3 text-sm font-medium text-error"
          >
            {error}
          </p>
        )}

        <form method="post" onSubmit={handleSubmit} className="space-y-5">
          <FormField
            label="Email"
            name="username"
            type="email"
            required
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <div className="space-y-2">
            <label htmlFor="admin-login-password" className="block font-sans text-sm font-medium text-espresso">
              Password <span className="ml-0.5 text-bronze-deep" aria-hidden="true">*</span>
            </label>
            <div className="relative">
              <input
                id="admin-login-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-12 w-full rounded-[var(--radius-control)] border border-field-border bg-white pr-12 pl-4 font-sans text-base text-espresso transition-colors hover:border-espresso focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
                className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-control)] text-espresso-muted transition-colors hover:bg-sand hover:text-espresso focus-visible:outline-2 focus-visible:outline-espresso absolute top-1/2 right-0.5 -translate-y-1/2"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <label className="flex min-h-11 cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-5 w-5 shrink-0 accent-espresso"
            />
            <span className="text-sm text-espresso">Keep me signed in on this device</span>
          </label>

          <Button type="submit" variant="primary" fullWidth loading={busy}>
            {busy ? 'Signing in...' : 'Sign in'}
          </Button>
        </form>

        <p className="text-center text-xs text-espresso-muted">
          <Link href="/" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-espresso">
            Return to website
          </Link>
        </p>
      </Card>
    </div>
  );
}
