"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { Home } from "lucide-react";
import { loginSchema, LoginInput } from "@/validations/auth";

export default function LoginPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginInput) => {
    setIsLoading(true);
    setServerError(null);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error || "Authentication failed.");
      }

      if (payload.user.role === "ADMIN") {
        router.push("/admin/dashboard");
      } else {
        router.push("/employee/dashboard");
      }
      router.refresh();
    } catch (err: any) {
      setServerError(err.message || "An unhandled authentication error has occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#FCFCFD] text-[#1D1B20] flex items-center justify-center px-4">
      <Link href="/" className="fixed top-5 left-5 inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-600 shadow-xs hover:bg-gray-50 transition-all">
        <Home className="h-3.5 w-3.5" /> Home
      </Link>
      <div className="w-full max-w-sm space-y-8">

        {/* Clean, sharp minimalist headers */}
        <div className="text-center">
          <h2 className="text-2xl sm:text-3xl font-medium tracking-tight text-[#111111]">
            HRFlow Portal Login
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-gray-500">
            Access your workforce management panel account
          </p>
        </div>

        {serverError && (
          <div className="rounded-xl bg-red-50 p-4 text-xs text-red-700 border border-red-100">
            {serverError}
          </div>
        )}

        <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-4">
            
            {/* Input Element: Email */}
            <div>
              <label htmlFor="email" className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                disabled={isLoading}
                {...register("email")}
                className="block w-full rounded-xl border border-gray-200 bg-gray-50/50 px-4 py-3 text-gray-900 placeholder-gray-400 focus:border-gray-900 focus:bg-white focus:outline-none focus:ring-4 focus:ring-gray-900/5 sm:text-sm transition-all"
                placeholder="you@company.com"
              />
              {errors.email && (
                <p className="mt-1 text-xs text-red-600 font-medium">{errors.email.message}</p>
              )}
            </div>

            {/* Input Element: Password */}
            <div>
              <label htmlFor="password" className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                Password
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                disabled={isLoading}
                {...register("password")}
                className="block w-full rounded-xl border border-gray-200 bg-gray-50/50 px-4 py-3 text-gray-900 placeholder-gray-400 focus:border-gray-900 focus:bg-white focus:outline-none focus:ring-4 focus:ring-gray-900/5 sm:text-sm transition-all"
                placeholder="••••••••"
              />
              {errors.password && (
                <p className="mt-1 text-xs text-red-600 font-medium">{errors.password.message}</p>
              )}
            </div>
          </div>

          {/* Action buttons styled exactly like the reference image pills */}
          <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-[#111111] hover:bg-black text-white text-sm font-medium px-6 py-3 rounded-full shadow-sm transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isLoading ? "Validating Session..." : "Sign In"}
            </button>

            <Link
              href="/register"
              className="w-full bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 text-sm font-medium px-6 py-3 rounded-full text-center shadow-xs transition-all duration-200"
            >
              Request Access
            </Link>
          </div>
        </form>
        
      </div>
    </div>
  );
}