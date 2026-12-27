import {
  ArrowRight, BriefcaseBusiness, TrendingUp, GraduationCap,
  Handshake, ShoppingBag, Sparkles, Globe2, ShieldCheck, Users
} from "lucide-react";

const departments = [
  { icon: BriefcaseBusiness, title: "Work & opportunities", text: "Explore freelance projects, remote roles and verified business opportunities." },
  { icon: ShoppingBag, title: "Global marketplace", text: "Discover physical products, digital goods and services from independent sellers." },
  { icon: Handshake, title: "Business connections", text: "Find suppliers, partners, service providers and new ways to collaborate." },
  { icon: GraduationCap, title: "Skills & learning", text: "Build practical skills through learning resources and expert-led services." },
  { icon: TrendingUp, title: "Grow your business", text: "Reach customers, promote your services and manage business opportunities." },
  { icon: Users, title: "Creator network", text: "Connect creators with brands for transparent, professional partnerships." }
];

const steps = [
  ["01", "Create your account", "Set up a profile and choose how you want to participate."],
  ["02", "Discover opportunities", "Browse work, products, services and businesses in one place."],
  ["03", "Build and grow", "Connect, collaborate and keep track of your activity."]
];

export default function Home() {
  return (
    <main>
      <header className="sticky top-0 z-50 border-b border-[#E7DCC4] bg-[#F5EBD0]/95 backdrop-blur">
        <div className="container flex h-[76px] items-center justify-between">
          <a href="/" className="flex items-center gap-3" aria-label="INTER GLOBAL MARKETING home">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-[#30211D] text-sm font-black tracking-tight text-[#C49A55]">IGM</span>
            <span className="hidden text-sm font-extrabold tracking-[.11em] sm:block">INTER GLOBAL MARKETING</span>
          </a>
          <nav className="hidden items-center gap-7 text-sm font-semibold text-[#57443E] lg:flex">
            <a href="#opportunities" className="hover:text-[#7F011F]">Explore</a>
            <a href="#how-it-works" className="hover:text-[#7F011F]">How it works</a>
            <a href="/freelancers" className="hover:text-[#7F011F]">Freelancers</a>
            <a href="/pricing" className="hover:text-[#7F011F]">Pricing</a>
            <a href="#businesses" className="hover:text-[#7F011F]">For businesses</a>
          </nav>
          <div className="flex items-center gap-3">
            <a href="/login" className="hidden text-sm font-bold sm:block">Log in</a>
            <a href="/register" className="rounded-full bg-[#7F011F] px-5 py-3 text-sm font-extrabold text-white transition hover:bg-[#650018]">Get started <span aria-hidden="true">→</span></a>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden bg-[#F5EBD0] text-[#30211D]">
        
        <div className="container relative grid min-h-[650px] items-center gap-12 py-20 lg:grid-cols-[1.15fr_.85fr]">
          <div className="max-w-2xl">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#C49A55]/60 bg-white/60 px-4 py-2 text-xs font-bold tracking-wide text-[#7F011F]">
              <Globe2 size={15} /> OPPORTUNITY HAS NO BORDERS
            </div>
            <p className="eyebrow !text-[#7F011F]">Trade · Earn · Grow · Global</p>
            <h1 className="mt-5 text-5xl font-black leading-[1.05] tracking-[-.045em] sm:text-6xl lg:text-[72px]">
              A world of <span className="text-[#7F011F]">opportunities.</span>
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-8 text-[#57443E]">
              One place to discover work, trade products, offer services and build valuable business connections across the world.
            </p>
            <div className="mt-9 flex flex-wrap gap-4" id="get-started">
              <a href="#opportunities" className="inline-flex items-center gap-3 rounded-full bg-[#7F011F] px-7 py-4 font-extrabold text-white hover:bg-[#650018]">Explore the platform <ArrowRight size={18} /></a>
              <a href="#how-it-works" className="rounded-full border border-[#7F011F]/40 px-7 py-4 font-bold text-[#30211D] hover:bg-white/60">See how it works</a>
            </div>
            <div className="mt-12 flex flex-wrap gap-x-8 gap-y-3 text-xs font-semibold tracking-wide text-[#75645B]">
              <span className="flex items-center gap-2"><ShieldCheck size={15} /> Trust-focused platform</span>
              <span className="flex items-center gap-2"><Globe2 size={15} /> Built for global access</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[440px]">
            <div className="absolute -inset-5 rounded-[40px] bg-[#7F011F]/10 blur-2xl" />
            <div className="relative rounded-[30px] border border-[#E7DCC4] bg-white p-6 shadow-xl shadow-[#30211D]/5 sm:p-8">
              <div className="flex items-center justify-between border-b border-[#E7DCC4] pb-5">
                <div><p className="text-xs font-bold uppercase tracking-[.18em] text-[#7F011F]">The global hub</p><p className="mt-1 text-lg font-extrabold">Explore what’s possible</p></div>
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#C49A55] text-[#30211D]"><Sparkles size={21} /></span>
              </div>
              <div className="mt-5 space-y-3">
                {[
                  ["Find a project", "Freelance & remote work", "↗"],
                  ["Launch a storefront", "Products & digital goods", "↗"],
                  ["Grow connections", "Businesses & partnerships", "↗"]
                ].map(([title, sub, arrow]) => (
                  <div key={title} className="flex items-center justify-between rounded-2xl border border-[#E7DCC4] bg-[#F5EBD0]/55 p-4">
                    <div><p className="font-bold">{title}</p><p className="mt-1 text-xs text-[#806C61]">{sub}</p></div>
                    <span className="text-xl text-[#C49A55]">{arrow}</span>
                  </div>
                ))}
              </div>
              <div className="mt-5 rounded-2xl bg-[#7F011F] p-5 text-white">
                <p className="text-xs font-extrabold uppercase tracking-[.16em]">Your next step starts here</p>
                <p className="mt-2 text-2xl font-black">Make your next move count.</p>
              </div>
              <p className="mt-5 text-center text-[11px] text-[#806C61]">A platform concept preview · Features are being built</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section-space" id="opportunities">
        <div className="container">
          <div className="max-w-2xl">
            <p className="eyebrow">One platform, many possibilities</p>
            <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-5xl">Find your place in the global economy.</h2>
            <p className="mt-5 leading-7 text-[#75645B]">Whether you’re an individual, independent professional or established company, IGM is being designed to help you find the right connections and opportunities.</p>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {departments.map(({ icon: Icon, title, text }) => (
              <article key={title} className="rounded-3xl border border-[#E7DCC4] bg-white p-7 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-[#C49A55]/10">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#F5EBD0] text-[#7F011F]"><Icon size={23} /></span>
                <h3 className="mt-6 text-xl font-extrabold">{title}</h3>
                <p className="mt-3 leading-7 text-[#75645B]">{text}</p>
                <span className="mt-6 inline-flex items-center gap-2 text-sm font-extrabold text-[#7F011F]">Explore department <ArrowRight size={15} /></span>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section-space bg-[#F5EBD0]" id="how-it-works">
        <div className="container">
          <div className="max-w-xl">
            <p className="eyebrow">A clear starting point</p>
            <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-5xl">Simple to join. Built to grow.</h2>
          </div>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {steps.map(([number, title, text]) => (
              <div key={number} className="border-t-2 border-[#7F011F] pt-6">
                <p className="text-sm font-black tracking-[.2em] text-[#7F011F]">{number}</p>
                <h3 className="mt-4 text-xl font-extrabold">{title}</h3>
                <p className="mt-3 leading-7 text-[#75645B]">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-space bg-[#F5EBD0] text-[#30211D]" id="businesses">
        <div className="container grid items-center gap-8 lg:grid-cols-[1fr_auto]">
          <div className="max-w-2xl">
            <p className="eyebrow !text-[#7F011F]">For companies and entrepreneurs</p>
            <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-5xl">A better way to connect business with opportunity.</h2>
            <p className="mt-5 leading-7 text-[#57443E]">Discover talent, reach new customers, source products and build partnerships through one connected marketplace.</p>
          </div>
          <a href="#get-started" className="inline-flex items-center justify-center gap-3 rounded-full bg-[#7F011F] px-7 py-4 font-extrabold text-white hover:bg-[#650018]">For businesses <ArrowRight size={18} /></a>
        </div>
      </section>

      <footer className="border-t border-[#E7DCC4] bg-[#F5EBD0] py-9">
        <div className="container flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div><p className="font-black tracking-[.12em]">INTER GLOBAL MARKETING</p><p className="mt-1 text-sm text-[#806e57]">A World of Opportunities.</p><a href="/pricing" className="mt-2 inline-block text-xs font-bold text-[#7F011F] underline">View pricing</a></div>
          <p className="text-xs text-[#806e57]">© {new Date().getFullYear()} INTER GLOBAL MARKETING. All rights reserved.</p>
        </div>
      </footer>
    </main>
  );
}
