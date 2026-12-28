import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return NextResponse.json({ error: "Sign in to add a business." }, { status: 401 });
  const body = await request.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  if (!name || name.length > 100) return NextResponse.json({ error: "Enter a business name of up to 100 characters." }, { status: 400 });
  const country = typeof body?.country_code === "string" ? body.country_code.trim().toUpperCase() : "";
  if (!/^[A-Z]{2}$/.test(country)) return NextResponse.json({ error: "Enter a valid two-letter country code." }, { status: 400 });
  const website = typeof body?.website_url === "string" ? body.website_url.trim() : "";
  if (website) {
    try {
      const parsed = new URL(website);
      if (!["http:", "https:"].includes(parsed.protocol)) throw new Error();
    } catch {
      return NextResponse.json({ error: "Enter a valid http or https website URL." }, { status: 400 });
    }
  }
  const slugBase = name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "business";
  const { data: business, error } = await supabase.from("businesses").insert({
    owner_user_id: user.id,
    name,
    slug: slugBase + "-" + crypto.randomUUID().slice(0, 8),
    business_type: typeof body?.business_type === "string" ? body.business_type.slice(0, 60) : null,
    country_code: country,
    website_url: website || null,
    description: typeof body?.description === "string" ? body.description.slice(0, 2000) : null,
    industry: typeof body?.industry === "string" ? body.industry.slice(0, 100) : null,
    city: typeof body?.city === "string" ? body.city.slice(0, 100) : null,
    region: typeof body?.region === "string" ? body.region.slice(0, 100) : null,
    business_address: typeof body?.business_address === "string" ? body.business_address.slice(0, 250) : null,
    verification_status: "unverified"
  }).select("id,name,slug,verification_status").single();
  if (error) {
    const message = error.message.includes("BUSINESS_LIMIT_REACHED") ? "You have reached your business limit. Upgrade your plan to add another business." : error.message;
    return NextResponse.json({ error: message }, { status: 403 });
  }
  return NextResponse.json({ business }, { status: 201 });
}
