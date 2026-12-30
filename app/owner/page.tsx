import IGMGlobeMark from "@/components/igm-globe-mark";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import OwnerControlClient from "@/components/owner-control-client";
import OwnerOperationsClient from "@/components/owner-operations-client";
import OwnerAnalyticsClient from "@/components/owner-analytics-client";
import OwnerAuditLogsClient from "@/components/owner-audit-logs-client";
import OwnerFinanceClient from "@/components/owner-finance-client";
import OwnerMemberVerificationClient from "@/components/owner-member-verification-client";
import OwnerContentReportsClient from "@/components/owner-content-reports-client";

export default async function OwnerPage() {
  const supabase:any = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: owner } = await supabase.from("platform_owners").select("user_id").eq("user_id", user.id).maybeSingle();
  if (!owner) {
    return <main className="min-h-screen bg-slate-50 px-5 py-16"><div className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white p-8"><Link href="/dashboard" className="text-sm font-bold text-slate-700">← Dashboard</Link><h1 className="mt-6 text-3xl font-black text-slate-950">Owner access required</h1><p className="mt-3 leading-7 text-slate-600">This control centre is restricted to the registered platform owner.</p></div></main>;
  }

  const [profilesResult, rolesResult, businessesResult, listingsResult, applicationsResult, requestsResult, usersCount, businessesCount, listingsCount, pendingListingsCount, pendingRequestsCount, applicationsCount, analyticsMembersResult, ordersResult, enquiriesResult, analyticsListingsResult, auditLogsResult, financeResult, verificationHistoryResult, memberVerificationResult] = await Promise.all([
    supabase.from("profiles").select("id,full_name,username,country_code,created_at").order("created_at", { ascending: false }).limit(100),
    supabase.from("user_roles").select("id,user_id,role,status,granted_at").eq("role", "admin").order("created_at", { ascending: false }),
    supabase.from("businesses").select("id,name,owner_user_id,country_code,verification_status,verification_badge_tier,created_at,description,website_url,business_type").order("created_at", { ascending: false }).limit(100),
    supabase.from("marketplace_listings").select("id,title,listing_type,status,country_code,owner_user_id,created_at,summary,description,price_amount,currency").order("created_at", { ascending: false }).limit(100),
    supabase.from("opportunity_applications").select("id,listing_id,applicant_user_id,status,created_at").order("created_at", { ascending: false }).limit(100),
    supabase.from("role_requests").select("id,user_id,requested_role,status,created_at").order("created_at", { ascending: false }).limit(100),
    supabase.from("profiles").select("id", { count: "exact", head: true }),
    supabase.from("businesses").select("id", { count: "exact", head: true }),
    supabase.from("marketplace_listings").select("id", { count: "exact", head: true }),
    supabase.from("marketplace_listings").select("id", { count: "exact", head: true }).eq("status", "pending_review"),
    supabase.from("role_requests").select("id", { count: "exact", head: true }).eq("status", "pending"),
    supabase.from("opportunity_applications").select("id", { count: "exact", head: true }),
    supabase.from("profiles").select("id,created_at").order("created_at", { ascending: false }).limit(5000),
    supabase.from("marketplace_orders").select("id,buyer_user_id,seller_user_id,listing_id,quantity,total_amount,currency,status,created_at").order("created_at", { ascending: false }).limit(2000),
    supabase.from("marketplace_enquiries").select("id,buyer_user_id,created_at").order("created_at", { ascending: false }).limit(2000),
    supabase.from("marketplace_listings").select("id,title").limit(5000),
    supabase.from("platform_audit_logs").select("id,actor_user_id,action,entity_table,entity_id,changed_fields,created_at").order("created_at", { ascending: false }).limit(250),
    supabase.from("platform_financial_transactions").select("id,transaction_group_id,account_type,account_user_id,entry_side,amount,currency,source_type,source_id,status,provider,provider_reference,description,created_at,posted_at").order("created_at", { ascending: false }).limit(300),
    supabase.from("business_verification_reviews").select("id,business_id,actor_user_id,action,previous_status,new_status,reason,created_at").order("created_at", { ascending: false }).limit(100),
    supabase.from("igm_member_verification_requests").select("id,user_id,status,request_note,created_at").eq("status","pending").order("created_at",{ascending:true})
  ]);

  const { data: digitalAssets } = await supabase.from("marketplace_digital_assets").select("id,listing_id,file_name,file_size_bytes").in("listing_id", ((listingsResult.data ?? []) as any[]).filter((item:any) => item.listing_type === "digital_product").map((item:any) => item.id));

  const { data: contentReportRows } = await supabase.from("igm_content_reports").select("id,reporter_user_id,target_type,target_id,reason,details,status,created_at").order("created_at", { ascending: false }).limit(300);
  const reportRows = contentReportRows ?? [];
  const reportUserIds = [...new Set(reportRows.flatMap((report: any) => [report.reporter_user_id, ...(report.target_type === "account" ? [report.target_id] : [])]))];
  const reportPostIds = reportRows.filter((report: any) => report.target_type === "post").map((report: any) => report.target_id);
  const [{ data: reportProfiles }, { data: reportPosts }] = await Promise.all([
    reportUserIds.length ? supabase.from("profiles").select("id,full_name,username").in("id", reportUserIds) : Promise.resolve({ data: [] }),
    reportPostIds.length ? supabase.from("igm_posts").select("id,content").in("id", reportPostIds) : Promise.resolve({ data: [] })
  ]);
  const contentReports = reportRows.map((report: any) => {
    const reporter = (reportProfiles ?? []).find((profile: any) => profile.id === report.reporter_user_id);
    const targetProfile = report.target_type === "account" ? (reportProfiles ?? []).find((profile: any) => profile.id === report.target_id) : null;
    const post = report.target_type === "post" ? (reportPosts ?? []).find((item: any) => item.id === report.target_id) : null;
    return { ...report, reporter_name: reporter?.full_name || (reporter?.username ? "@" + reporter.username : "IGM member"), target_name: targetProfile ? (targetProfile.full_name || (targetProfile.username ? "@" + targetProfile.username : "IGM account")) : "Post " + report.target_id.slice(0, 8), post_content: post?.content ?? null };
  });

  const profiles = profilesResult.data ?? [];
  const memberVerificationRequests=(memberVerificationResult.data??[]).map((r:any)=>({...r,full_name:profiles.find((p:any)=>p.id===r.user_id)?.full_name??null,username:profiles.find((p:any)=>p.id===r.user_id)?.username??null}));
  const admins = (rolesResult.data ?? []).map((role: any) => ({
    id: role.id,
    user_id: role.user_id,
    status: role.status,
    granted_at: role.granted_at,
    full_name: profiles.find((profile: any) => profile.id === role.user_id)?.full_name ?? "IGM member"
  }));

  return <main className="min-h-screen bg-slate-50 px-4 py-6 text-slate-950 md:px-8 md:py-10">
    <div className="mx-auto max-w-7xl">
      <Link href="/dashboard" className="text-sm font-semibold text-slate-600 hover:text-slate-950">← Member dashboard</Link>
      <header className="mt-6 rounded-[2rem] border border-[#C49A55]/25 bg-[#30211D] p-7 text-white shadow-[0_18px_45px_rgba(48,33,29,.12)] md:p-10">
        <div className="mb-5 flex items-center gap-3"><IGMGlobeMark size={42} className="rounded-xl bg-[#F5EBD0]"/><div><p className="text-xs font-bold uppercase tracking-[.2em] text-slate-300">INTER GLOBAL MARKETING</p><p className="mt-1 text-[10px] font-semibold uppercase tracking-widest text-[#C49A55]">Private founder access</p></div></div>
        <h1 className="mt-3 text-3xl font-black md:text-5xl">Owner Headquarters</h1>
        <p className="mt-3 max-w-3xl leading-7 text-slate-300">Your private command centre for platform operations, marketplace activity, member oversight and administrator authority.</p>
        <div className="mt-6 inline-flex rounded-full border border-slate-600 px-4 py-2 text-xs font-bold text-slate-200">Authenticated platform owner</div>
      </header>

      <section className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
        {[
          ["All members", usersCount.count ?? 0],
          ["Businesses", businessesCount.count ?? 0],
          ["All listings", listingsCount.count ?? 0],
          ["Applications", applicationsCount.count ?? 0],
          ["Pending listings", pendingListingsCount.count ?? 0],
          ["Pending role requests", pendingRequestsCount.count ?? 0]
        ].map(([label,value]) => <article key={label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><p className="text-xs font-semibold text-slate-500">{label}</p><p className="mt-2 text-2xl font-black tabular-nums">{value}</p></article>)}
      </section>

      <div className="mt-6 flex flex-wrap gap-3"><Link href="/owner/b2b" className="inline-flex rounded-full bg-[#30211D] px-5 py-3 text-sm font-bold text-white">Review B2B reports →</Link><Link href="/owner/affiliates" className="inline-flex rounded-full bg-[#7F011F] px-5 py-3 text-sm font-bold text-white">Review affiliate campaigns →</Link><Link href="/owner/creators" className="inline-flex rounded-full border border-[#C49A55] bg-[#30211D] px-5 py-3 text-sm font-bold text-white">Review creator campaigns →</Link><Link href="/owner/feedback" className="inline-flex rounded-full border border-[#C49A55] bg-white px-5 py-3 text-sm font-bold text-[#7F011F]">View app feedback →</Link></div>
      <div className="mt-12 space-y-14">
        <OwnerMemberVerificationClient requests={memberVerificationRequests}/>
        <OwnerContentReportsClient reports={contentReports}/>
        <OwnerAnalyticsClient members={analyticsMembersResult.data ?? []} orders={ordersResult.data ?? []} enquiries={enquiriesResult.data ?? []} listings={analyticsListingsResult.data ?? []} />
        <OwnerFinanceClient entries={financeResult.data ?? []} />
        <OwnerAuditLogsClient logs={auditLogsResult.data ?? []} />
        <OwnerOperationsClient members={profiles} businesses={businessesResult.data ?? []} listings={listingsResult.data ?? []} applications={applicationsResult.data ?? []} requests={requestsResult.data ?? []} verificationHistory={verificationHistoryResult.data ?? []} digitalAssets={digitalAssets ?? []} />
      </div>
      <section id="staff" className="mt-14 scroll-mt-24 border-t border-slate-200 pt-8">
        <div className="mb-4"><p className="text-xs font-bold uppercase tracking-widest text-slate-500">Platform authority</p><h2 className="mt-1 text-2xl font-black">Staff and administrator control</h2></div>
        <OwnerControlClient ownerId={user.id} profiles={profiles.map((p:any)=>({...p,full_name:p.full_name ?? ""}))} admins={admins} />
      </section>
      <footer className="mt-10 border-t border-slate-200 pt-5 text-xs leading-6 text-slate-500">Owner access is verified on the server and protected by database row-level security. Payment-based revenue and subscription reporting will become available after verified payment records and provider settlement events are connected.</footer>
    </div>
  </main>;
}
