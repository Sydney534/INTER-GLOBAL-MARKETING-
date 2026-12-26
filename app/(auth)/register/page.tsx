import AuthForm from "@/components/auth-form";

export default function RegisterPage() {
  return (
    <>
      <p className="text-xs font-extrabold uppercase tracking-[.18em] text-[#80540e]">Join the network</p>
      <h1 className="mt-3 text-4xl font-black tracking-tight">Create your account</h1>
      <p className="mt-3 leading-7 text-[#806e57]">Set up your IGM account to discover opportunities and connections.</p>
      {!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ? (
        <p className="mt-6 rounded-xl border border-[#e8d4a9] bg-[#fff5df] p-4 text-sm leading-6 text-[#624713]">The registration experience is ready for connection. A separate IGM Supabase project and its public connection details are still required.</p>
      ) : <AuthForm mode="register" />}
    </>
  );
}
