import {
  ArrowRight, BriefcaseBusiness, ChartNoAxesCombined, GraduationCap,
  Handshake, ShoppingBag, Sparkles, Globe2, ShieldCheck, Users
} from "lucide-react";

const departments = [
  { icon: BriefcaseBusiness, title: "Work & opportunities", text: "Explore freelance projects, remote roles and verified business opportunities." },
  { icon: ShoppingBag, title: "Global marketplace", text: "Discover physical products, digital goods and services from independent sellers." },
  { icon: Handshake, title: "Business connections", text: "Find suppliers, partners, service providers and new ways to collaborate." },
  { icon: GraduationCap, title: "Skills & learning", text: "Build practical skills through learning resources and expert-led services." },
  { icon: ChartNoAxesCombined, title: "Grow your business", text: "Reach customers, promote your services and manage business opportunities." },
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
      <header className="sticky top-0 z-50 border-b border-[#eadcc9] bg-[#fffaf5]/95 backdrop-blur">
        <div className="container flex h-[76px] items-center justify-between">
          <a href="/" className="flex items-center gap-3" aria-label="INTER GLOBAL MARKETING home">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-[#211608] text-sm font-black tracking-tight text-[#F3CE7D]">IGM</span>
            <span className="hidden text-sm font-extrabold tracking-[.11em] sm:block">INTER GLOBAL MARKETING</span>
          </a>
          <nav className="hidden items-center gap-7 text-sm font-semibold text-[#59452b] lg:flex">
            <a href="#opportunities" className="hover:text-[#a36c13]">Explore</a>
            <a href="#how-it-works" className="hover:text-[#a36c13]">How it works</a>
            <a href="#businesses" className="hover:text-[#a36c13]">For businesses</a>
          </nav>
          <div className="flex items-center gap-3">
            <a href="#get-started" className="hidden text-sm font-bold sm:block">Log in</a>
            <a href="#get-started" className="rounded-full bg-[#D99A28] px-5 py-3 text-sm font-extrabold text-[#211608] transition hover:bg-[#F3CE7D]">Get started <span aria-hidden="true">→</span></a>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden bg-[#211608] text-[#fffaf5]">
        <div className="absolute inset-0 grid-pattern opacity-70" />
        <div className="container relative grid min-h-[650px] items-center gap-12 py-20 lg:grid-cols-[1.15fr_.85fr]">
          <div className="max-w-2xl">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#705018] bg-[#705018]/20 px-4 py-2 text-xs font-bold tracking-wide text-[#F3CE7D]">
              <Globe2 size={15} /> OPPORTUNITY HAS NO BORDERS
            </div>
            <p className="eyebrow !text-[#F3CE7D]">Trade · Earn · Grow · Global</p>
            <h1 className="mt-5 text-5xl font-black leading-[1.05] tracking-[-.045em] sm:text-6xl lg:text-[72px]">
              A world of <span className="text-[#D99A28]">opportunities.</span>
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-8 text-[#e6d9c8]">
              One place to discover work, trade products, offer services and build valuable business connections across the world.
            </p>
            <div className="mt-9 flex flex-wrap gap-4" id="get-started">
              <a href="#opportunities" className="inline-flex items-center gap-3 rounded-full bg-[#D99A28] px-7 py-4 font-extrabold text-[#211608] hover:bg-[#F3CE7D]">Explore the platform <ArrowRight size={18} /></a>
              <a href="#how-it-works" className="rounded-full border border-[#8c7758] px-7 py-4 font-bold text-white hover:bg-white/10">See how it works</a>
            </div>
            <div className="mt-12 flex flex-wrap gap-x-8 gap-y-3 text-xs font-semibold tracking-wide text-[#c9b99f]">
              <span className="flex items-center gap-2"><ShieldCheck size={15} /> Trust-focused platform</span>
              <span className="flex items-center gap-2"><Globe2 size={15} /> Built for global access</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[440px]">
            <div className="absolute -inset-5 rounded-[40px] bg-[#D99A28]/10 blur-2xl" />
            <div className="relative rounded-[30px] border border-[#705018] bg-[#2b1e0c] p-6 shadow-2xl sm:p-8">
              <div className="flex items-center justify-between border-b border-[#705018]/70 pb-5">
                <div><p className="text-xs font-bold uppercase tracking-[.18em] text-[#F3CE7D]">The global hub</p><p className="mt-1 text-lg font-extrabold">Explore what’s possible</p></div>
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#D99A28] text-[#211608]"><Sparkles size={21} /></span>
              </div>
              <div className="mt-5 space-y-3">
                {[
                  ["Find a project", "Freelance & remote work", "↗"],
                  ["Launch a storefront", "Products & digital goods", "↗"],
                  ["Grow connections", "Businesses & partnerships", "↗"]
                ].map(([title, sub, arrow]) => (
                  <div key={title} className="flex items-center justify-between rounded-2xl border border-[#705018]/60 bg-[#211608]/70 p-4">
                    <div><p className="font-bold">{title}</p><p className="mt-1 text-xs text-[#c9b99f]">{sub}</p></div>
                    <span className="text-xl text-[#F3CE7D]">{arrow}</span>
                  </div>
                ))}
              </div>
              <div className="mt-5 rounded-2xl bg-[#D99A28] p-5 text-[#211608]">
                <p className="text-xs font-extrabold uppercase tracking-[.16em]">Your next step starts here</p>
                <p className="mt-2 text-2xl font-black">Make your next move count.</p>
              </div>
              <p className="mt-5 text-center text-[11px] text-[#b9a98e]">A platform concept preview · Features are being built</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section-space" id="opportunities">
        <div className="container">
          <div className="max-w-2xl">
            <p className="eyebrow">One platform, many possibilities</p>
            <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-5xl">Find your place in the global economy.</h2>
            <p className="mt-5 leading-7 text-[#715f49]">Whether you’re an individual, independent professional or established company, IGM is being designed to help you find the right connections and opportunities.</p>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {departments.map(({ icon: Icon, title, text }) => (
              <article key={title} className="rounded-3xl border border-[#eadcc9] bg-white p-7 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-[#705018]/10">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#fff0d4] text-[#80540e]"><Icon size={23} /></span>
                <h3 className="mt-6 text-xl font-extrabold">{title}</h3>
                <p className="mt-3 leading-7 text-[#715f49]">{text}</p>
                <span className="mt-6 inline-flex items-center gap-2 text-sm font-extrabold text-[#80540e]">Explore department <ArrowRight size={15} /></span>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section-space bg-[#f4eadc]" id="how-it-works">
        <div className="container">
          <div className="max-w-xl">
            <p className="eyebrow">A clear starting point</p>
            <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-5xl">Simple to join. Built to grow.</h2>
          </div>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {steps.map(([number, title, text]) => (
              <div key={number} className="border-t-2 border-[#D99A28] pt-6">
                <p className="text-sm font-black tracking-[.2em] text-[#a36c13]">{number}</p>
                <h3 className="mt-4 text-xl font-extrabold">{title}</h3>
                <p className="mt-3 leading-7 text-[#715f49]">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-space bg-[#211608] text-[#fffaf5]" id="businesses">
        <div className="container grid items-center gap-8 lg:grid-cols-[1fr_auto]">
          <div className="max-w-2xl">
            <p className="eyebrow !text-[#F3CE7D]">For companies and entrepreneurs</p>
            <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-5xl">A better way to connect business with opportunity.</h2>
            <p className="mt-5 leading-7 text-[#e6d9c8]">Discover talent, reach new customers, source products and build partnerships through one connected marketplace.</p>
          </div>
          <a href="#get-started" className="inline-flex items-center justify-center gap-3 rounded-full bg-[#D99A28] px-7 py-4 font-extrabold text-[#211608] hover:bg-[#F3CE7D]">For businesses <ArrowRight size={18} /></a>
        </div>
      </section>

      <footer className="border-t border-[#eadcc9] bg-[#fffaf5] py-9">
        <div className="container flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div><p className="font-black tracking-[.12em]">INTER GLOBAL MARKETING</p><p className="mt-1 text-sm text-[#806e57]">A World of Opportunities.</p></div>
          <p className="text-xs text-[#806e57]">© {new Date().getFullYear()} INTER GLOBAL MARKETING. All rights reserved.</p>
        </div>
      </footer>
    </main>
  );
}
