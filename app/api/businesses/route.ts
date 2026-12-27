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
  const [{ data: role }, { data: owner }] = await Promise.all([
    supabase.from("user_roles").select("user_id").eq("user_id", user.id).eq("role", "business").eq("status", "active").maybeSingle(),
    supabase.from("platform_owners").select("user_id").eq("user_id", user.id).maybeSingle()
  ]);
  if (!role && !owner) return NextResponse.json({ error: "Business access is required before creating a business." }, { status: 403 });
  const slugBase = name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "business";
  const { data: business, error } = await supabase.from("businesses").insert({
    owner_user_id: user.id,
    name,
    slug: slugBase + "-" + crypto.randomUUID().slice(0, 8),
    business_type: typeof body?.business_type === "string" ? body.business_type.slice(0, 60) : null,
    country_code: country,
    website_url: website || null,
    description: typeof body?.description === "string" ? body.description.slice(0, 2000) : null,
    verification_status: "unverified"
  }).select("id,name,slug,verification_status").single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ business }, { status: 201 });
}
