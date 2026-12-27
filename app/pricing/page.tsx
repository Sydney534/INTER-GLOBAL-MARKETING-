import Link from "next/link";
import { ArrowRight, BadgeCheck, Megaphone, Package, Users, Zap } from "lucide-react";

const plans = [
  {
    name: "Free",
    price: "$0",
    annual: "$0",
    description: "Start participating in IGM without a membership fee.",
    features: ["1 business workspace", "1 primary earning role", "Standard platform access", "Access to paid opportunities and marketplace", "Standard individual promotion prices"],
    commission: "12% physical · 15% digital · 12% freelance/services · 15% affiliate",
    tone: "plain"
  },
  {
    name: "Premium",
    price: "$10",
    annual: "$100",
    description: "For members who want more ways to participate and grow.",
    features: ["Up to 5 business workspaces", "Multiple permitted earning roles", "1 included staff seat", "Reduced individual boost prices", "Advanced member tools and analytics"],
    commission: "5% physical · 7% digital · 5% freelance/services · 7% affiliate",
    tone: "gold"
  },
  {
    name: "Business",
    price: "$25",
    annual: "$250",
    description: "For businesses managing people, activity and customers on IGM.",
    features: ["Business management workspace", "5 included staff seats", "Business tools and analytics", "15% off individual boosts", "0% IGM commission across all 5 activities"],
    commission: "0% across all 5 activities",
    tone: "wine"
  },
  {
    name: "Enterprise",
    price: "$100",
    annual: "$1,000",
    description: "For larger organisations that need room to operate at scale.",
    features: ["Unlimited business workspaces", "20 included staff seats", "Advanced analytics and reporting", "Custom business tools and integrations", "20% off individual boosts", "0% IGM commission across all 5 activities"],
    commission: "0% across all 5 activities",
    tone: "dark"
  }
];

const boosts = [
  ["Product boost", "$3.99", "$3.59", "$3.39", "$3.19"],
  ["Freelancer profile boost", "$4.99", "$4.49", "$4.24", "$3.99"],
  ["Business profile boost", "$6.99", "$6.29", "$5.94", "$5.59"],
  ["Job advertisement boost", "$5.99", "$5.39", "$5.09", "$4.79"],
  ["Service listing boost", "$4.99", "$4.49", "$4.24", "$3.99"]
];

const adPackages = [
  { name: "Starter", monthly: "$19", annual: "$190", campaigns: "1 active campaign", items: ["Basic audience targeting", "Standard sponsored placement", "Basic campaign performance report"] },
  { name: "Growth", monthly: "$49", annual: "$490", campaigns: "Up to 3 active campaigns", items: ["More audience targeting options", "Priority sponsored placement", "Campaign analytics and engagement reports"] },
  { name: "Professional", monthly: "$99", annual: "$990", campaigns: "Up to 10 active campaigns", items: ["Advanced audience targeting", "Premium sponsored placements", "Detailed analytics and campaign comparisons", "Multiple campaign management"] },
  { name: "Enterprise Advertising", monthly: "$200", annual: "$2,000", campaigns: "Multiple advertising campaigns", items: ["Multiple business brands", "Advanced audience targeting", "Premium advertising placements", "Detailed performance reporting", "Dedicated advertising support"] }
];

const placements = [
  ["Homepage featured placement", "$29"],
  ["Top-of-category placement", "$15"],
  ["Sponsored search placement", "$19"],
  ["Featured business of the week", "$49"],
  ["Featured freelancer of the week", "$29"]
];

const seatRows = [
  ["Free", "0", "Not available", "Not available"],
  ["Premium", "1", "$5/month", "$50/year"],
  ["Business", "5", "$3/month", "$30/year"],
  ["Enterprise", "20", "$2/month", "$20/year"]
];

export default function PricingPage() {
  return (
    <main className="min-h-screen bg-[#F5EBD0] text-[#30211D]">
      <header className="sticky top-0 z-40 border-b border-[#E7DCC4] bg-[#F5EBD0]/95 backdrop-blur">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5">
          <Link href="/" className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-[#30211D] text-sm font-black text-[#C49A55]">IGM</span>
            <span className="text-xs font-black tracking-[.12em] sm:text-sm">INTER GLOBAL MARKETING</span>
          </Link>
          <nav className="flex items-center gap-4 text-sm font-bold sm:gap-6">
            <Link href="/" className="hidden text-[#57443E] hover:text-[#7F011F] sm:block">Home</Link>
            <Link href="/login" className="text-[#57443E] hover:text-[#7F011F]">Log in</Link>
            <Link href="/register" className="rounded-full bg-[#7F011F] px-4 py-2.5 text-white hover:bg-[#650018]">Get started</Link>
          </nav>
        </div>
      </header>

      <section className="relative overflow-hidden border-b border-[#E7DCC4]">
        <div className="mx-auto max-w-7xl px-5 py-16 md:py-24">
          <p className="text-xs font-black uppercase tracking-[.2em] text-[#7F011F]">Straightforward pricing</p>
          <div className="mt-5 grid gap-8 lg:grid-cols-[1fr_.65fr] lg:items-end">
            <div>
              <h1 className="max-w-3xl text-4xl font-black leading-[1.05] tracking-[-.04em] sm:text-6xl">Choose how you want to <span className="text-[#7F011F]">grow with IGM.</span></h1>
              <p className="mt-6 max-w-2xl text-base leading-8 text-[#75645B]">Start free, upgrade when you need more workspace and business tools, or purchase promotion and advertising separately. Prices are displayed in US dollars.</p>
            </div>
            <div className="rounded-3xl border border-[#C49A55]/50 bg-white/75 p-6">
              <div className="flex items-center gap-3"><BadgeCheck className="text-[#7F011F]" size={22}/><p className="font-extrabold">Annual plans save 16.7%</p></div>
              <p className="mt-2 text-sm leading-6 text-[#75645B]">Pay for 10 months and get 12 months of membership or advertising access. Annual pricing is shown on every eligible plan.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16">
        <div className="max-w-2xl">
          <p className="text-xs font-black uppercase tracking-[.18em] text-[#7F011F]">Membership plans</p>
          <h2 className="mt-3 text-3xl font-black sm:text-4xl">The right level for every stage.</h2>
          <p className="mt-3 leading-7 text-[#75645B]">Every plan gives access to IGM's core platform. Paid plans add workspace capacity, team seats and lower or zero marketplace commissions.</p>
        </div>
        <div className="mt-9 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {plans.map((plan) => (
            <article key={plan.name} className={`flex flex-col rounded-[26px] border p-6 shadow-sm ${plan.tone === "wine" ? "border-[#7F011F] bg-[#7F011F] text-white" : plan.tone === "dark" ? "border-[#30211D] bg-[#30211D] text-white" : "border-[#E7DCC4] bg-white"}`}>
              <p className={`text-xs font-black uppercase tracking-[.16em] ${plan.tone === "plain" ? "text-[#75645B]" : plan.tone === "gold" ? "text-[#9B7134]" : "text-[#E8C98F]"}`}>{plan.name}</p>
              <div className="mt-5 flex items-end gap-1"><span className="text-4xl font-black tracking-tight">{plan.price}</span><span className={`pb-1 text-sm ${plan.tone === "plain" || plan.tone === "gold" ? "text-[#75645B]" : "text-white/70"}`}>/ month</span></div>
              <p className={`mt-2 text-sm font-semibold ${plan.tone === "plain" || plan.tone === "gold" ? "text-[#9B7134]" : "text-[#E8C98F]"}`}>{plan.annual} / year</p>
              <p className={`mt-4 min-h-[60px] text-sm leading-6 ${plan.tone === "plain" || plan.tone === "gold" ? "text-[#75645B]" : "text-white/75"}`}>{plan.description}</p>
              <div className={`my-5 border-t ${plan.tone === "plain" || plan.tone === "gold" ? "border-[#E7DCC4]" : "border-white/20"}`}/>
              <ul className="flex-1 space-y-3 text-sm leading-5">
                {plan.features.map((feature) => <li key={feature} className="flex gap-2"><span className={`font-black ${plan.tone === "plain" || plan.tone === "gold" ? "text-[#7F011F]" : "text-[#E8C98F]"}`}>✓</span><span>{feature}</span></li>)}
              </ul>
              <div className={`mt-6 rounded-2xl p-4 ${plan.tone === "plain" || plan.tone === "gold" ? "bg-[#F5EBD0]" : "bg-white/10"}`}>
                <p className={`text-[10px] font-black uppercase tracking-[.13em] ${plan.tone === "plain" || plan.tone === "gold" ? "text-[#75645B]" : "text-white/65"}`}>IGM transaction commission</p>
                <p className="mt-2 text-xs font-bold leading-5">{plan.commission}</p>
              </div>
              <Link href="/register" className={`mt-6 inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-extrabold ${plan.tone === "wine" || plan.tone === "dark" ? "bg-[#F5EBD0] text-[#30211D]" : "bg-[#7F011F] text-white"}`}>Get started <ArrowRight size={16}/></Link>
            </article>
          ))}
        </div>
        <p className="mt-5 text-xs leading-5 text-[#75645B]">Business and Enterprise members pay 0% IGM commission on physical products, digital products, freelance projects, service bookings and affiliate campaigns. This excludes separately purchased optional advertising and promotional services.</p>
        <div className="mt-10">
          <h3 className="text-xl font-black">Commission by activity</h3>
          <p className="mt-2 text-sm text-[#75645B]">The applicable rate depends on the membership active on the selling or earning account.</p>
          <div className="mt-5 overflow-x-auto rounded-2xl border border-[#E7DCC4] bg-white">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="bg-[#F5EBD0] text-xs uppercase tracking-wide text-[#57443E]"><tr><th className="px-5 py-4">Activity</th><th className="px-5 py-4">Free</th><th className="px-5 py-4">Premium</th><th className="px-5 py-4">Business</th><th className="px-5 py-4">Enterprise</th></tr></thead>
              <tbody>
                {[
                  ["Physical product sales", "12%", "5%", "0%", "0%"],
                  ["Digital product sales", "15%", "7%", "0%", "0%"],
                  ["Freelance projects", "12%", "5%", "0%", "0%"],
                  ["Service bookings", "12%", "5%", "0%", "0%"],
                  ["Affiliate campaigns", "15%", "7%", "0%", "0%"]
                ].map((row) => <tr key={row[0]} className="border-t border-[#E7DCC4]">{row.map((value, index) => <td key={index} className={`px-5 py-4 ${index === 0 ? "font-bold" : "font-semibold"}`}>{value}</td>)}</tr>)}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="border-y border-[#E7DCC4] bg-white/55">
        <div className="mx-auto max-w-7xl px-5 py-16">
          <div className="flex items-center gap-3"><Zap className="text-[#7F011F]" size={22}/><p className="text-xs font-black uppercase tracking-[.18em] text-[#7F011F]">Individual promotions</p></div>
          <div className="mt-3 flex flex-col justify-between gap-3 md:flex-row md:items-end"><h2 className="text-3xl font-black sm:text-4xl">Boost one thing for 7 days.</h2><p className="max-w-xl text-sm leading-6 text-[#75645B]">No advertising package required. Purchase a single boost whenever you want extra visibility.</p></div>
          <div className="mt-8 overflow-x-auto rounded-2xl border border-[#E7DCC4] bg-white">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-[#F5EBD0] text-xs uppercase tracking-wide text-[#57443E]"><tr><th className="px-5 py-4">Promotion</th><th className="px-5 py-4">Free</th><th className="px-5 py-4">Premium</th><th className="px-5 py-4">Business</th><th className="px-5 py-4">Enterprise</th></tr></thead>
              <tbody>{boosts.map((row) => <tr key={row[0]} className="border-t border-[#E7DCC4]"><th className="px-5 py-4 font-bold">{row[0]}</th>{row.slice(1).map((price, index) => <td key={index} className="px-5 py-4 font-semibold">{price}</td>)}</tr>)}</tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-[#75645B]">Membership discounts: Free 0%, Premium 10%, Business 15%, Enterprise 20%. Prices above are rounded to the nearest cent.</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16">
        <div className="flex items-center gap-3"><Megaphone className="text-[#7F011F]" size={22}/><p className="text-xs font-black uppercase tracking-[.18em] text-[#7F011F]">Advertising packages</p></div>
        <div className="mt-3 max-w-2xl"><h2 className="text-3xl font-black sm:text-4xl">Run campaigns across IGM.</h2><p className="mt-3 leading-7 text-[#75645B]">For wider campaign reach and ongoing promotion. Available to Free, Premium, Business and Enterprise members, independently of membership.</p></div>
        <div className="mt-9 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {adPackages.map((pkg) => <article key={pkg.name} className="rounded-3xl border border-[#E7DCC4] bg-white p-6 shadow-sm">
            <p className="text-xs font-black uppercase tracking-[.15em] text-[#7F011F]">{pkg.name}</p>
            <p className="mt-5 text-3xl font-black">{pkg.monthly}<span className="text-sm font-semibold text-[#75645B]"> / month</span></p>
            <p className="mt-2 text-sm font-bold text-[#9B7134]">{pkg.annual} / year</p>
            <p className="mt-5 rounded-xl bg-[#F5EBD0] px-3 py-2 text-sm font-bold">{pkg.campaigns}</p>
            <ul className="mt-5 space-y-3 text-sm leading-6 text-[#57443E]">{pkg.items.map(item=><li key={item} className="flex gap-2"><span className="font-black text-[#7F011F]">✓</span>{item}</li>)}</ul>
          </article>)}
        </div>
        <div className="mt-5 flex items-start gap-3 rounded-2xl border border-[#C49A55]/50 bg-[#F5EBD0] p-5"><Package className="mt-0.5 shrink-0 text-[#7F011F]" size={20}/><p className="text-sm leading-6 text-[#57443E]"><strong>Manual renewal:</strong> Advertising packages do not renew automatically. When a package ends, the customer decides whether to purchase it again. Annual packages cost the equivalent of 10 monthly payments.</p></div>
      </section>

      <section className="border-y border-[#E7DCC4] bg-white/55">
        <div className="mx-auto max-w-7xl px-5 py-16">
          <p className="text-xs font-black uppercase tracking-[.18em] text-[#7F011F]">Featured placements</p>
          <h2 className="mt-3 text-3xl font-black sm:text-4xl">Premium visibility. Clear prices.</h2>
          <p className="mt-3 text-sm leading-6 text-[#75645B]">Each placement runs for 7 days. These fixed prices are the same for every membership; membership discounts do not apply.</p>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {placements.map(([name, price])=><article key={name} className="rounded-2xl border border-[#E7DCC4] bg-white p-5"><p className="min-h-12 text-sm font-bold">{name}</p><p className="mt-3 text-2xl font-black text-[#7F011F]">{price}</p><p className="mt-1 text-xs text-[#75645B]">7 days</p></article>)}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16">
        <div className="flex items-center gap-3"><Users className="text-[#7F011F]" size={22}/><p className="text-xs font-black uppercase tracking-[.18em] text-[#7F011F]">Team seats</p></div>
        <h2 className="mt-3 text-3xl font-black sm:text-4xl">Add people as your team grows.</h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[#75645B]">Included seats are part of the membership. Extra seats are optional and billed separately.</p>
        <div className="mt-8 overflow-x-auto rounded-2xl border border-[#E7DCC4] bg-white">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-[#F5EBD0] text-xs uppercase tracking-wide text-[#57443E]"><tr><th className="px-5 py-4">Membership</th><th className="px-5 py-4">Included seats</th><th className="px-5 py-4">Extra seat / month</th><th className="px-5 py-4">Extra seat / year</th></tr></thead>
            <tbody>{seatRows.map(row=><tr key={row[0]} className="border-t border-[#E7DCC4]">{row.map((value,index)=><td key={index} className={`px-5 py-4 ${index===0?"font-bold":""}`}>{value}</td>)}</tr>)}</tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-[#75645B]">Annual extra-seat prices also give two months free. The business owner counts as one of the included seats.</p>
      </section>

      <section className="bg-[#30211D] text-white">
        <div className="mx-auto max-w-7xl px-5 py-14 md:flex md:items-center md:justify-between md:gap-8">
          <div><p className="text-xs font-black uppercase tracking-[.18em] text-[#C49A55]">Start with what you need</p><h2 className="mt-3 text-3xl font-black sm:text-4xl">Your next opportunity starts here.</h2><p className="mt-3 max-w-xl text-sm leading-6 text-white/70">Join IGM for free. Upgrade or purchase optional promotion when it makes sense for you.</p></div>
          <Link href="/register" className="mt-7 inline-flex shrink-0 items-center gap-2 rounded-full bg-[#F5EBD0] px-7 py-4 font-extrabold text-[#30211D] md:mt-0">Create your free account <ArrowRight size={17}/></Link>
        </div>
      </section>

      <footer className="border-t border-[#E7DCC4] bg-[#F5EBD0] py-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-black tracking-[.12em]">INTER GLOBAL MARKETING</p><p className="mt-1 text-xs text-[#75645B]">A World of Opportunities.</p></div><div className="flex gap-5 text-sm font-bold text-[#57443E]"><Link href="/">Home</Link><Link href="/login">Log in</Link><Link href="/register">Get started</Link></div></div>
      </footer>
    </main>
  );
}
