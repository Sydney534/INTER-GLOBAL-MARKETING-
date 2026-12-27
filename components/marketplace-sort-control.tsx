"use client";

import { useRouter } from "next/navigation";
import IGMSelect, { type IGMSelectOption } from "@/components/igm-select";

export default function MarketplaceSortControl({ value, options, query, type, category }: {
  value: string;
  options: IGMSelectOption[];
  query: string;
  type: string;
  category: string;
}) {
  const router = useRouter();
  function change(next: string) {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (type !== "all") params.set("type", type);
    if (category) params.set("category", category);
    if (next !== "newest") params.set("sort", next);
    router.push("/marketplace" + (params.size ? "?" + params.toString() : ""));
  }
  return <div className="sm:w-52"><IGMSelect ariaLabel="Sort marketplace listings" value={value} onChange={change} options={options}/></div>;
}
