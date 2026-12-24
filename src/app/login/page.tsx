'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Languages,
  Loader2,
  Lock,
  MapPin,
  Phone,
  ShoppingBag,
  Sprout,
  User,
} from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { useApp } from '@/components/AppContext';
import { LANGUAGES } from '@/lib/i18n';
import { isValidPhone, sanitizePhone, type UserRole } from '@/lib/auth';

export default function LoginPage() {
  const router = useRouter();
  const { user, isReady, login, signup } = useAuth();
  const { language, setShowLangModal, tr } = useApp();

  const [role, setRole] = useState<UserRole>('farmer');
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');

  // Form fields
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [district, setDistrict] = useState('Mysuru');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [phoneError, setPhoneError] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const currentLang =
    LANGUAGES.find((l) => l.code === language)?.nativeName ?? 'English';

  useEffect(() => {
    if (!isReady || !user) return;
    router.replace(user.role === 'consumer' ? '/market' : '/');
  }, [isReady, user, router]);

  function handleRoleChange(nextRole: UserRole) {
    setRole(nextRole);
    setFormError('');
  }

  function handleModeChange(nextMode: 'signin' | 'signup') {
    setMode(nextMode);
    setFormError('');
    setPhoneError('');
  }

  function handlePhoneChange(e: React.ChangeEvent<HTMLInputElement>) {
    const digits = sanitizePhone(e.target.value);
    setPhone(digits);
    if (phoneError && isValidPhone(digits)) {
      setPhoneError('');
    }
    if (formError) setFormError('');
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError('');
    setPhoneError('');

    if (!isValidPhone(phone)) {
      setPhoneError('Please enter a valid 10-digit phone number.');
      return;
    }

    if (mode === 'signup') {
      if (!fullName.trim()) {
        setFormError('Please enter your full name.');
        return;
      }
      if (!district.trim()) {
        setFormError('Please enter your village or district.');
        return;
      }
      if (password.length < 6) {
        setFormError('Password must be at least 6 characters long.');
        return;
      }
    } else if (!password) {
      setFormError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      const res =
        mode === 'signup'
          ? await signup({
              name: fullName,
              phone,
              district,
              role,
              password,
            })
          : await login({
              phone,
              password,
              role,
            });

      if (!res.ok || !res.user) {
        setFormError(res.error || 'Authentication failed. Please try again.');
        return;
      }

      router.replace(res.user.role === 'consumer' ? '/market' : '/');
    } catch {
      setFormError('Unable to complete request in this browser. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (!isReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F9FA]">
        <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#1B5E20]">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span>Loading KrishiMitra 360...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex flex-col">
      {/* Compact Header */}
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1B5E20] text-white shadow-xs">
              <Sprout className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold text-[#1B5E20] leading-tight">
                {tr('app_name')}
              </h1>
              <p className="text-xs text-gray-500">{tr('app_tagline')}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowLangModal(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-[#E8F5E9] px-3 py-1.5 text-xs font-bold text-[#1B5E20] hover:bg-emerald-100 transition"
          >
            <Languages className="h-4 w-4" />
            <span>{currentLang}</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 mx-auto w-full max-w-2xl px-4 py-6 sm:py-10 space-y-5">
        <div className="text-center space-y-1">
          <h2 className="text-2xl font-extrabold text-gray-900">
            Welcome to {tr('app_name')}
          </h2>
          <p className="text-sm text-gray-600">
            Choose your account type to continue
          </p>
        </div>

        {/* Role Selector Cards */}
        <section
          aria-label="Account role selector"
          className="grid grid-cols-1 sm:grid-cols-2 gap-3"
        >
          <button
            type="button"
            onClick={() => handleRoleChange('farmer')}
            className={`relative rounded-2xl border-2 p-4 text-left transition shadow-xs ${
              role === 'farmer'
                ? 'border-[#1B5E20] bg-[#E8F5E9]/70'
                : 'border-gray-200 bg-white hover:border-emerald-300'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                  role === 'farmer'
                    ? 'bg-[#1B5E20] text-white'
                    : 'bg-emerald-50 text-[#1B5E20]'
                }`}
              >
                <Sprout className="h-6 w-6" />
              </div>
              {role === 'farmer' && (
                <CheckCircle2 className="h-5 w-5 text-[#1B5E20] shrink-0" />
              )}
            </div>
            <div className="mt-3 text-base font-bold text-gray-900">Farmer</div>
            <p className="mt-1 text-xs text-gray-600 leading-relaxed">
              Access weather, AI Crop Doctor, Mandi rates, schemes, community,
              profit tracker, and sell produce.
            </p>
          </button>

          <button
            type="button"
            onClick={() => handleRoleChange('consumer')}
            className={`relative rounded-2xl border-2 p-4 text-left transition shadow-xs ${
              role === 'consumer'
                ? 'border-[#1B5E20] bg-[#E8F5E9]/70'
                : 'border-gray-200 bg-white hover:border-emerald-300'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                  role === 'consumer'
                    ? 'bg-[#1B5E20] text-white'
                    : 'bg-amber-50 text-amber-700'
                }`}
              >
                <ShoppingBag className="h-6 w-6" />
              </div>
              {role === 'consumer' && (
                <CheckCircle2 className="h-5 w-5 text-[#1B5E20] shrink-0" />
              )}
            </div>
            <div className="mt-3 text-base font-bold text-gray-900">
              Buyer / Consumer
            </div>
            <p className="mt-1 text-xs text-gray-600 leading-relaxed">
              Browse and buy fresh produce directly from farmers with the Market
              Assistant.
            </p>
          </button>
        </section>

        {/* Auth Card */}
        <section className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
          {/* Sign In / Create Account Tabs */}
          <div className="grid grid-cols-2 border-b border-gray-200 bg-gray-50 p-1.5 gap-1.5">
            <button
              type="button"
              onClick={() => handleModeChange('signin')}
              className={`rounded-xl py-2.5 text-sm font-bold transition ${
                mode === 'signin'
                  ? 'bg-white text-[#1B5E20] shadow-xs border border-gray-200'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => handleModeChange('signup')}
              className={`rounded-xl py-2.5 text-sm font-bold transition ${
                mode === 'signup'
                  ? 'bg-white text-[#1B5E20] shadow-xs border border-gray-200'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate className="p-5 space-y-4">
            <div className="text-xs font-semibold text-[#1B5E20] bg-[#E8F5E9] border border-emerald-200 rounded-xl px-3.5 py-2 flex items-center gap-2">
              {role === 'farmer' ? (
                <Sprout className="h-4 w-4 shrink-0" />
              ) : (
                <ShoppingBag className="h-4 w-4 shrink-0" />
              )}
              <span>
                {mode === 'signin' ? 'Signing in as ' : 'Creating account as '}
                <strong>
                  {role === 'farmer' ? 'Farmer' : 'Buyer / Consumer'}
                </strong>
              </span>
            </div>

            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Full Name
                </label>
                <div className="relative">
                  <User className="h-4 w-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (formError) setFormError('');
                    }}
                    placeholder="Enter your full name"
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 pl-9 pr-3 py-2.5 text-sm text-gray-900 focus:border-[#1B5E20] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <label className="block text-xs font-bold text-gray-700">
                  Mobile Number
                </label>
                <span
                  className={`text-[11px] font-semibold ${
                    phone.length === 10
                      ? 'text-[#1B5E20]'
                      : phone.length > 0
                        ? 'text-amber-700'
                        : 'text-gray-400'
                  }`}
                >
                  {phone.length}/10 digits
                </span>
              </div>
              <div className="relative">
                <Phone className="h-4 w-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  pattern="[0-9]{10}"
                  required
                  value={phone}
                  onChange={handlePhoneChange}
                  placeholder="10-digit mobile number"
                  className={`w-full rounded-xl border pl-9 pr-3 py-2.5 text-sm text-gray-900 focus:bg-white focus:outline-none ${
                    phoneError
                      ? 'border-red-400 bg-red-50/40 focus:border-red-500'
                      : 'border-gray-200 bg-gray-50 focus:border-[#1B5E20]'
                  }`}
                />
              </div>
              {phoneError && (
                <p className="mt-1 flex items-center gap-1 text-xs font-medium text-red-700">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{phoneError}</span>
                </p>
              )}
            </div>

            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Village / District
                </label>
                <div className="relative">
                  <MapPin className="h-4 w-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={district}
                    onChange={(e) => {
                      setDistrict(e.target.value);
                      if (formError) setFormError('');
                    }}
                    placeholder="e.g., Nanjangud, Mysuru"
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 pl-9 pr-3 py-2.5 text-sm text-gray-900 focus:border-[#1B5E20] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Password {mode === 'signup' ? '(min 6 characters)' : ''}
              </label>
              <div className="relative">
                <Lock className="h-4 w-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={mode === 'signup' ? 6 : 1}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (formError) setFormError('');
                  }}
                  placeholder={
                    mode === 'signup'
                      ? 'Create a password (min 6 chars)'
                      : 'Enter your password'
                  }
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 pl-9 pr-10 py-2.5 text-sm text-gray-900 focus:border-[#1B5E20] focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-gray-500 hover:bg-gray-200/70"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {formError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-800"
              >
                <AlertCircle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#1B5E20] px-5 py-3 text-sm font-bold text-white hover:bg-[#144A18] disabled:opacity-60 transition"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Please wait...</span>
                </>
              ) : (
                <>
                  <span>
                    {mode === 'signin' ? 'Sign In' : 'Create Account'}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>
        </section>

        <p className="text-center text-[11px] text-gray-500">
          Prototype local authentication stored securely in your browser with
          SHA-256 password hashing.
        </p>
      </main>
    </div>
  );
}
