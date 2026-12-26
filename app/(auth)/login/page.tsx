import AuthForm from "@/components/auth-form";

export default function LoginPage() {
  return (
    <>
      <p className="text-xs font-extrabold uppercase tracking-[.18em] text-[#80540e]">Welcome back</p>
      <h1 className="mt-3 text-4xl font-black tracking-tight">Log in to IGM</h1>
      <p className="mt-3 leading-7 text-[#806e57]">Access your account and continue where you left off.</p>
      {!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ? (
        <p className="mt-6 rounded-xl border border-[#e8d4a9] bg-[#fff5df] p-4 text-sm leading-6 text-[#624713]">Authentication is prepared but not connected yet. The platform needs its own Supabase project URL and publishable key before accounts can be created.</p>
      ) : <AuthForm mode="login" />}
    </>
  );
}
