"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { resolveLoginEmail } from "@/lib/auth";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const supabase = createClient();
    const { error: authError } = await supabase.auth.signInWithPassword({
      email: resolveLoginEmail(username),
      password,
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    router.push("/");
    router.refresh();
  };

  return (
    <main className="min-h-screen flex items-center justify-center px-4 bg-gray-50">
      <form
        onSubmit={handleLogin}
        className="w-full max-w-md bg-white rounded-xl shadow-sm border p-6 space-y-4"
      >
        <div className="text-center space-y-1">
          <h1 className="text-xl font-bold text-gray-900">Sign In</h1>
          <p className="text-sm text-gray-500">
            Internal access only — Morhum Bir Muktijodha Sadequl Islam Atimkhana
          </p>
        </div>

        <label className="block">
          <span className="text-sm text-gray-600">Username</span>
          <input
            type="text"
            required
            autoComplete="username"
            className="mt-1 w-full border rounded-lg px-3 py-2"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="admin"
          />
        </label>

        <label className="block">
          <span className="text-sm text-gray-600">Password</span>
          <input
            type="password"
            required
            autoComplete="current-password"
            className="mt-1 w-full border rounded-lg px-3 py-2"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>

        {error && (
          <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50"
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>
    </main>
  );
}
