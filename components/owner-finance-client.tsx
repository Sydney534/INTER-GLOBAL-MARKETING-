"use client";

type Entry = {
  id:string; transaction_group_id:string; account_type:string; account_user_id:string|null;
  entry_side:string; amount:number; currency:string; source_type:string; source_id:string|null;
  status:string; provider:string|null; provider_reference:string|null; description:string|null;
  created_at:string; posted_at:string|null;
};

function money(amount:number,currency:string) {
  try { return new Intl.NumberFormat(undefined,{style:"currency",currency}).format(amount); }
  catch { return currency + " " + amount.toFixed(2); }
}

export default function OwnerFinanceClient({entries}:{entries:Entry[]}) {
  const posted=entries.filter(e=>e.status==="posted");
  const reversed=entries.filter(e=>e.status==="reversed");
  const currencies=[...new Set(entries.map(e=>e.currency))];
  const groups=new Set(entries.map(e=>e.transaction_group_id)).size;
  return <section id="financial-centre" className="mt-8 rounded-3xl border border-[#E7DCC5] bg-white p-5 shadow-sm md:p-7">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div><p className="text-xs font-bold uppercase tracking-widest text-[#7F011F]">Finance and settlement</p>
        <h2 className="mt-1 text-2xl font-black text-[#30211D]">Owner Financial Centre</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#75665C]">Append-only financial ledger. Entries are posted only through balanced, verified backend events.</p>
      </div>
      <span className="rounded-full border border-[#E7DCC5] px-3 py-1 text-xs font-bold text-[#66564D]">Ledger foundation</span>
    </div>
    <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {[["Ledger entries",entries.length],["Transaction groups",groups],["Posted entries",posted.length],["Reversed entries",reversed.length]].map(([label,value])=>
        <article key={label} className="rounded-2xl border border-[#E7DCC5] bg-[#FAF5EA] p-4"><p className="text-xs font-semibold text-[#75665C]">{label}</p><p className="mt-2 text-2xl font-black text-[#30211D]">{value}</p></article>)}
    </div>
    {currencies.length>0 && <p className="mt-4 text-xs text-[#75665C]">Currencies recorded: {currencies.join(", ")}. Different currencies are kept separate and are never added together.</p>}
    <div className="mt-5 overflow-x-auto">
      <table className="w-full min-w-[850px] text-left text-sm">
        <thead className="bg-[#F8F2E5] text-xs uppercase tracking-wide text-[#75665C]"><tr>
          <th className="px-4 py-3">Date</th><th className="px-4 py-3">Source</th><th className="px-4 py-3">Account</th><th className="px-4 py-3">Entry</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Reference</th>
        </tr></thead>
        <tbody>{entries.map(e=><tr key={e.id} className="border-t border-[#F0E9DC]">
          <td className="whitespace-nowrap px-4 py-3 text-xs text-[#75665C]">{new Date(e.created_at).toLocaleString()}</td>
          <td className="px-4 py-3 font-semibold text-[#30211D]">{e.source_type.replaceAll("_"," ")}</td>
          <td className="px-4 py-3 text-[#66564D]">{e.account_type}</td>
          <td className="px-4 py-3 capitalize text-[#66564D]">{e.entry_side}</td>
          <td className="whitespace-nowrap px-4 py-3 font-bold tabular-nums text-[#30211D]">{money(Number(e.amount),e.currency)}</td>
          <td className="px-4 py-3"><span className="rounded-full bg-[#F5EBD0] px-3 py-1 text-xs font-bold capitalize text-[#66564D]">{e.status}</span></td>
          <td className="px-4 py-3 font-mono text-xs text-[#75665C]">{(e.provider_reference || e.source_id || e.transaction_group_id).slice(0,12)}</td>
        </tr>)}</tbody>
      </table>
      {entries.length===0 && <div className="rounded-2xl border border-dashed border-[#D8C9AD] p-8 text-center"><p className="font-bold text-[#30211D]">No financial ledger entries yet</p><p className="mt-2 text-sm leading-6 text-[#75665C]">This is expected. Existing marketplace purchase requests are not proof of payment, so they have not been imported as revenue.</p></div>}
    </div>
    <div className="mt-5 rounded-2xl bg-[#F8F2E5] p-4 text-sm leading-6 text-[#66564D]">
      <p className="font-bold text-[#30211D]">Commission calculation engine</p>
      <p className="mt-1">The database now includes a secure calculator that accepts a gross amount and an explicitly configured rate in basis points. No commission rate has been assumed or applied to existing orders.</p>
      <p className="mt-1">No payment provider is connected yet. This screen does not collect money, initiate payouts, or represent purchase requests as earnings.</p>
    </div>
  </section>;
}
