"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  BriefcaseBusiness,
  Building2,
  Check,
  ChevronDown,
  Clapperboard,
  Link2,
  Store,
  UserRound
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type AuthMode = "login" | "register";

const accountTypes = [
  { value: "individual", label: "Individual member", description: "Discover opportunities and connect with the community.", icon: UserRound },
  { value: "freelancer", label: "Freelancer", description: "Offer your skills and work with clients.", icon: BriefcaseBusiness },
  { value: "seller", label: "Seller", description: "List products and manage your storefront.", icon: Store },
  { value: "affiliate", label: "Affiliate", description: "Promote offers and earn approved commissions.", icon: Link2 },
  { value: "business", label: "Business", description: "Find talent, suppliers and business opportunities.", icon: Building2 },
  { value: "creator", label: "Creator", description: "Showcase your work and partner with brands.", icon: Clapperboard }
];

export default function AuthForm({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const isRegister = mode === "register";
  const [name, setName] = useState("");
  const [accountType, setAccountType] = useState("individual");
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const selectedAccount = accountTypes.find((item) => item.value === accountType) ?? accountTypes[0];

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
          <div className="relative">
            <label id="account-type-label" className="mb-2 block text-sm font-bold">How will you use IGM?</label>
            <button
              type="button"
              aria-labelledby="account-type-label"
              aria-haspopup="listbox"
              aria-expanded={accountMenuOpen}
              onClick={() => setAccountMenuOpen((open) => !open)}
              className="group flex w-full items-center gap-3 rounded-2xl border border-[#e4d5c1] bg-white px-4 py-3.5 text-left shadow-sm transition hover:border-[#b27a1a] hover:shadow-md focus:outline-none focus:ring-4 focus:ring-[#D99A28]/15"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#fff4df] text-[#80540e]">
                <selectedAccount.icon size={20} strokeWidth={1.8} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold text-[#211608]">{selectedAccount.label}</span>
                <span className="mt-0.5 block text-xs text-[#806e57]">Choose your primary account type</span>
              </span>
              <ChevronDown size={19} className={`shrink-0 text-[#80540e] transition-transform ${accountMenuOpen ? "rotate-180" : ""}`} />
            </button>

            {accountMenuOpen && (
              <div
                role="listbox"
                aria-labelledby="account-type-label"
                className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-[#e7d7c0] bg-[#fffdf9] p-2 shadow-[0_18px_50px_rgba(33,22,8,0.18)]"
              >
                <div className="px-3 pb-2 pt-1 text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#967849]">Select account type</div>
                {accountTypes.map((item) => {
                  const Icon = item.icon;
                  const selected = accountType === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onClick={() => {
                        setAccountType(item.value);
                        setAccountMenuOpen(false);
                      }}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition ${selected ? "bg-[#fff1d4]" : "hover:bg-[#f8f1e8]"}`}
                    >
                      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${selected ? "bg-[#D99A28] text-[#211608]" : "bg-[#f4eee5] text-[#705018]"}`}>
                        <Icon size={19} strokeWidth={1.8} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-bold text-[#211608]">{item.label}</span>
                        <span className="mt-0.5 block text-xs leading-5 text-[#806e57]">{item.description}</span>
                      </span>
                      {selected && <Check size={18} className="shrink-0 text-[#80540e]" />}
                    </button>
                  );
                })}
              </div>
            )}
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
