import Link from "next/link";
import { ArrowUpRight, BookOpen, Headset, TicketCheck, Bug, Flag, CreditCard, ShieldCheck } from "lucide-react";

const sections = [
  { number: "01", title: "Help Centre", description: "Find clear answers, step-by-step guidance and practical information about using INTER GLOBAL MARKETING.", href: "#help-centre", action: "Browse help topics", Icon: BookOpen },
  { number: "02", title: "Contact Support", description: "Get assistance from the IGM support team with an account, platform or service-related enquiry.", href: "#contact-support", action: "Contact the support team", Icon: Headset },
  { number: "03", title: "My Support Requests", description: "Keep track of the support enquiries you have submitted and any updates from our team.", href: "#support-requests", action: "View support requests", Icon: TicketCheck },
  { number: "04", title: "Report a Technical Issue", description: "Tell us about a technical fault, unexpected behaviour or feature that is not working as intended.", href: "#technical-issue", action: "Report an issue", Icon: Bug },
  { number: "05", title: "Report an Account or Post", description: "Report a post, account or other activity that may violate IGM standards. Reports are handled confidentially.", href: "#reporting", action: "Learn about reporting", Icon: Flag },
  { number: "06", title: "Payments and Billing Assistance", description: "Find guidance on purchases, subscriptions, billing questions and payment-related difficulties.", href: "#billing", action: "View billing guidance", Icon: CreditCard },
  { number: "07", title: "Safety Centre", description: "Review practical guidance for protecting your account and participating safely across IGM.", href: "#safety", action: "Read safety guidance", Icon: ShieldCheck },
];

export default function HelpSupportPage() {
  return <main className="min-h-screen bg-[#F5EBD0] px-4 py-8 text-[#30211D] sm:px-7 lg:px-10">
    <div className="mx-auto max-w-5xl">
      <Link href="/" className="inline-flex items-center gap-2 text-sm font-bold text-[#7F011F] hover:underline">← Back to IGM</Link>
      <header className="mt-8 border-b border-[#d9c8aa] pb-8">
        <p className="text-[11px] font-black uppercase tracking-[.22em] text-[#98784e]">INTER GLOBAL MARKETING · MEMBER ASSISTANCE</p>
        <h1 className="mt-3 max-w-3xl text-4xl font-black tracking-tight sm:text-5xl">Help &amp; Support</h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-[#705d52]">Find guidance, resolve an issue or contact our team. Choose the support area that best matches what you need.</p>
      </header>
      <nav aria-label="Help and support topics" className="mt-4 divide-y divide-[#ddceb5]">
        {sections.map(({number,title,description,href,action,Icon})=><a key={number} href={href} className="group grid gap-3 py-6 transition hover:px-2 sm:grid-cols-[58px_1fr_auto] sm:items-center">
          <span className="text-sm font-black tracking-widest text-[#B18A4D]">{number}</span>
          <span className="block"><span className="flex items-center gap-3 text-xl font-extrabold text-[#30211D]"><Icon size={20} strokeWidth={1.8} className="text-[#7F011F]"/>{title}</span><span className="mt-2 block max-w-2xl text-sm leading-6 text-[#75645B]">{description}</span></span>
          <span className="inline-flex items-center gap-2 text-sm font-extrabold text-[#7F011F] sm:justify-self-end">{action}<ArrowUpRight size={16} className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5"/></span>
        </a>)}
      </nav>
      <section id="help-centre" className="scroll-mt-8 border-t border-[#d9c8aa] py-8"><p className="text-[11px] font-black uppercase tracking-widest text-[#98784e]">01 · Help Centre</p><h2 className="mt-2 text-2xl font-black">How can we help?</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-[#75645B]">Guides and frequently asked questions will be organised here by account access, profiles, businesses, marketplace activity, messaging and subscriptions.</p></section>
      <section id="contact-support" className="scroll-mt-8 border-t border-[#d9c8aa] py-8"><p className="text-[11px] font-black uppercase tracking-widest text-[#98784e]">02 · Contact Support</p><h2 className="mt-2 text-2xl font-black">Speak with the support team</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-[#75645B]">For assistance, submit a support request with a clear description of the issue and the steps needed to reproduce it.</p></section>
      <section id="support-requests" className="scroll-mt-8 border-t border-[#d9c8aa] py-8"><p className="text-[11px] font-black uppercase tracking-widest text-[#98784e]">03 · My Support Requests</p><h2 className="mt-2 text-2xl font-black">Track your enquiries</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-[#75645B]">A support-request history will show each enquiry, its reference, current status and responses from the IGM team.</p></section>
      <section id="technical-issue" className="scroll-mt-8 border-t border-[#d9c8aa] py-8"><p className="text-[11px] font-black uppercase tracking-widest text-[#98784e]">04 · Technical Issues</p><h2 className="mt-2 text-2xl font-black">Tell us what is not working</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-[#75645B]">Include the affected feature, what happened, what you expected to happen and any relevant error message. Do not include passwords or verification codes.</p></section>
      <section id="reporting" className="scroll-mt-8 border-t border-[#d9c8aa] py-8"><p className="text-[11px] font-black uppercase tracking-widest text-[#98784e]">05 · Reporting</p><h2 className="mt-2 text-2xl font-black">Help keep IGM trustworthy</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-[#75645B]">Use the three-dot menu on another member’s post to report the post or the account. Choose the most relevant reason and provide additional context if necessary. Reports are confidential and submitted for review.</p></section>
      <section id="billing" className="scroll-mt-8 border-t border-[#d9c8aa] py-8"><p className="text-[11px] font-black uppercase tracking-widest text-[#98784e]">06 · Payments and Billing</p><h2 className="mt-2 text-2xl font-black">Payments and subscriptions</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-[#75645B]">For a billing enquiry, include the relevant transaction reference and date. Never share full payment-card details or banking passwords.</p><Link href="/pricing" className="mt-3 inline-flex items-center gap-2 text-sm font-extrabold text-[#7F011F]">View plans and billing information <ArrowUpRight size={15}/></Link></section>
      <section id="safety" className="scroll-mt-8 border-t border-[#d9c8aa] py-8"><p className="text-[11px] font-black uppercase tracking-widest text-[#98784e]">07 · Safety Centre</p><h2 className="mt-2 text-2xl font-black">Protect your account</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-[#75645B]">Use a unique password, keep recovery information current, review account activity and report suspicious behaviour. IGM will never ask you to disclose your password or one-time verification code.</p><Link href="/privacy-security" className="mt-3 inline-flex items-center gap-2 text-sm font-extrabold text-[#7F011F]">Review privacy and security settings <ArrowUpRight size={15}/></Link></section>
    </div>
  </main>;
}
