"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type AuthMode = "login" | "register";

const accountTypes = [
  { value: "individual", label: "Individual member" },
  { value: "freelancer", label: "Freelancer" },
  { value: "seller", label: "Seller" },
  { value: "affiliate", label: "Affiliate" },
  { value: "business", label: "Business" },
  { value: "creator", label: "Creator" }
];

export default function AuthForm({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const isRegister = mode === "register";
  const [name, setName] = useState("");
  const [accountType, setAccountType] = useState("individual");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");

    try {
      const supabase = createClient();

      if (isRegister) {
        const { data, error: authError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
            data: {
              full_name: name.trim(),
              requested_account_type: accountType
            }
          }
        });

        if (authError) throw authError;

        if (data.session) {
          router.push("/dashboard");
          router.refresh();
        } else {
          setMessage("Your account request was received. Check your email to confirm your address before signing in.");
        }
      } else {
        const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
        if (authError) throw authError;
        router.push("/dashboard");
        router.refresh();
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-5">
      {isRegister && (
        <>
          <div>
            <label htmlFor="full-name" className="mb-2 block text-sm font-bold">Full name</label>
            <input id="full-name" autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} className="auth-input" placeholder="Enter your name" />
          </div>
          <div>
            <label htmlFor="account-type" className="mb-2 block text-sm font-bold">How will you use IGM?</label>
            <select id="account-type" value={accountType} onChange={(e) => setAccountType(e.target.value)} className="auth-input">
              {accountTypes.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
            </select>
            <p className="mt-2 text-xs leading-5 text-[#806e57]">You can start with one account type. Additional role access will be managed by platform membership rules.</p>
          </div>
        </>
      )}

      <div>
        <label htmlFor="email" className="mb-2 block text-sm font-bold">Email address</label>
        <input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="auth-input" placeholder="you@example.com" />
      </div>

      <div>
        <label htmlFor="password" className="mb-2 block text-sm font-bold">Password</label>
        <input id="password" type="password" autoComplete={isRegister ? "new-password" : "current-password"} minLength={8} required value={password} onChange={(e) => setPassword(e.target.value)} className="auth-input" placeholder={isRegister ? "At least 8 characters" : "Enter your password"} />
      </div>

      {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {message && <p role="status" className="rounded-xl border border-[#e8d4a9] bg-[#fff5df] p-3 text-sm text-[#624713]">{message}</p>}

      <button disabled={busy} className="w-full rounded-full bg-[#D99A28] px-6 py-4 font-extrabold text-[#211608] transition hover:bg-[#F3CE7D] disabled:cursor-not-allowed disabled:opacity-60">
        {busy ? "Please wait..." : isRegister ? "Create account" : "Log in"}
      </button>

      <p className="text-center text-sm text-[#806e57]">
        {isRegister ? "Already have an account? " : "New to IGM? "}
        <Link className="font-extrabold text-[#80540e] underline underline-offset-4" href={isRegister ? "/login" : "/register"}>
          {isRegister ? "Log in" : "Create an account"}
        </Link>
      </p>
    </form>
  );
}
