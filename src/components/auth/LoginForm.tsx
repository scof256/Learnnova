"use client";

import Link from "next/link";
import { Mail, Lock, Github, Eye, EyeOff, Loader2, GraduationCap, Presentation } from "lucide-react";
import { useState } from "react";
import Image from "next/image";
import NavLogo from "@/assets/NavLogo.png";
import { Checkbox } from "@/components/ui/checkbox";
import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

// Set BYPASS_AUTH to true to deactivate traditional password validation and show role selector
// Set BYPASS_AUTH to false to reactivate the traditional login form
const BYPASS_AUTH = true;

function getRoleDashboard(role: string): string {
  const r = role?.toUpperCase();
  if (r === "ADMIN" || r === "SUPER_ADMIN") return "/admin";
  if (r === "INSTRUCTOR") return "/instructor";
  return "/student";
}

export default function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [useTraditionalAuth, setUseTraditionalAuth] = useState(!BYPASS_AUTH);
  const router = useRouter();

  const handleQuickLogin = async (role: 'student' | 'instructor') => {
    setLoading(true);
    setError("");

    const email = role === 'student' ? 'jabed@gmail.com' : 'jahedulislam@gmail.com';
    const password = '12345678';

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("Invalid demo credentials");
        setLoading(false);
      } else {
        const sessionRes = await fetch("/api/auth/session");
        const sessionData = await sessionRes.json();
        const finalRole = (sessionData?.user as any)?.role || "STUDENT";
        const dashboard = getRoleDashboard(finalRole);
        window.location.href = dashboard;
      }
    } catch (err) {
      setError("An unexpected error occurred during quick login");
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("Invalid email or password");
        setLoading(false);
      } else {
        // Fetch session to get role then redirect
        const sessionRes = await fetch("/api/auth/session");
        const sessionData = await sessionRes.json();
        const role = (sessionData?.user as any)?.role || "STUDENT";
        const dashboard = getRoleDashboard(role);
        window.location.href = dashboard;
      }
    } catch (err) {
      setError("An unexpected error occurred");
      setLoading(false);
    }
  };

  return (
    <div className="w-full lg:w-1/2 flex flex-col justify-center p-8 sm:p-24 xl:p-32 relative">
      <div className="max-w-[400px] w-full mx-auto">
        {/* Mobile Back Button */}
        <Link
          href="/"
          className="lg:hidden absolute top-8 left-8 flex items-center gap-2 text-slate-500 hover:text-slate-900 transition-colors"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="lucide lucide-arrow-left w-5 h-5"
          >
            <path d="m12 19-7-7 7-7" />
            <path d="M19 12H5" />
          </svg>
          Back
        </Link>

        <div className="mb-10">
          <Image
            src={NavLogo}
            alt="Logo"
            width={120}
            height={40}
            className="h-10 w-auto object-contain mb-6"
          />
          <h1 className="text-3xl font-bold text-slate-900 font-satoshi mb-2">
            {useTraditionalAuth ? "Welcome back" : "Choose your role"}
          </h1>
          <p className="text-slate-500 font-manrope">
            {useTraditionalAuth
              ? "Please enter your details to sign in."
              : "Access the system instantly with direct role selection."}
          </p>
        </div>

        <div className="space-y-5">
          {error && (
            <div className="p-3 rounded-lg bg-red-50 text-red-500 text-sm font-medium border border-red-100 italic">
              {error}
            </div>
          )}

          {!useTraditionalAuth ? (
            <div className="space-y-4">
              <button
                type="button"
                disabled={loading}
                onClick={() => handleQuickLogin('student')}
                className="w-full flex items-center gap-4 p-5 rounded-2xl border-2 border-slate-200 hover:border-yellow-500 hover:bg-yellow-50/20 transition-all text-left group disabled:opacity-60"
              >
                <div className="w-12 h-12 rounded-xl bg-yellow-100 flex items-center justify-center text-yellow-600 shrink-0 group-hover:scale-110 transition-all">
                  <GraduationCap className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <p className="font-bold text-slate-950 text-base">Login as Student</p>
                  <p className="text-xs text-slate-500 font-medium">Instant access to student dashboard</p>
                </div>
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={() => handleQuickLogin('instructor')}
                className="w-full flex items-center gap-4 p-5 rounded-2xl border-2 border-slate-200 hover:border-amber-500 hover:bg-amber-50/20 transition-all text-left group disabled:opacity-60"
              >
                <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center text-amber-600 shrink-0 group-hover:scale-110 transition-all">
                  <Presentation className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <p className="font-bold text-slate-950 text-base">Login as Instructor</p>
                  <p className="text-xs text-slate-500 font-medium">Instant access to instructor portal</p>
                </div>
              </button>

              {loading && (
                <div className="flex items-center justify-center gap-2 py-2 text-slate-500 text-sm font-medium">
                  <Loader2 className="w-4 h-4 animate-spin text-slate-900" />
                  <span>Logging in securely...</span>
                </div>
              )}

              <div className="pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setUseTraditionalAuth(true)}
                  className="w-full text-center text-xs font-bold text-slate-400 hover:text-slate-900 transition-colors uppercase tracking-widest"
                >
                  Or use standard authentication
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Social Login */}
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => signIn('google', { callbackUrl: '/auth/callback' })}
                  className="flex w-full items-center justify-center gap-2 py-2.5 px-4 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors text-sm font-medium text-slate-700"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      fill="#4285F4"
                    />
                    <path
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      fill="#34A853"
                    />
                    <path
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      fill="#FBBC05"
                    />
                    <path
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      fill="#EA4335"
                    />
                  </svg>
                  Google
                </button>
                <button
                  type="button"
                  onClick={() => signIn('github', { callbackUrl: '/auth/callback' })}
                  className="flex w-full items-center justify-center gap-2 py-2.5 px-4 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors text-sm font-medium text-slate-700"
                >
                  <Github className="w-5 h-5" />
                  GitHub
                </button>
              </div>

              <div className="relative flex items-center py-2">
                <div className="flex-grow border-t border-slate-200"></div>
                <span className="flex-shrink-0 mx-4 text-slate-400 text-xs uppercase font-medium">
                  Or log in with
                </span>
                <div className="flex-grow border-t border-slate-200"></div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-900" htmlFor="email">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  placeholder="name@example.com"
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-yellow-500/50 focus:border-yellow-500 transition-all font-manrope text-sm"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  className="text-sm font-medium text-slate-900"
                  htmlFor="password"
                >
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-sm font-medium text-yellow-600 hover:text-yellow-700"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="Enter your password"
                  className="w-full pl-11 pr-12 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-yellow-500/50 focus:border-yellow-500 transition-all font-manrope text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Checkbox id="remember" />
              <label
                htmlFor="remember"
                className="text-sm text-slate-600 select-none font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                Remember for 30 days
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-slate-900 text-white font-bold py-3.5 rounded-xl hover:bg-slate-800 transition-all shadow-lg hover:shadow-xl active:scale-[0.98] font-satoshi flex items-center justify-center disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin mr-2" />
                  Signing in...
                </>
              ) : (
                "Log in"
              )}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-slate-600 font-manrope">
            Don't have an account?{" "}
            <Link
              href="/signup"
              className="font-bold text-slate-900 hover:text-yellow-600 transition-colors"
            >
              Sign up for free
            </Link>
          </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
