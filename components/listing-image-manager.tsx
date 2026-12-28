"use client";

import { ChangeEvent, useEffect, useState } from "react";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";

type GalleryImage = {
  id: string;
  storage_path: string;
  alt_text: string;
  sort_order: number;
  is_cover: boolean;
};

export default function ListingImageManager({ listingId, ownerUserId }: { listingId: string; ownerUserId: string }) {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const supabase = createClient();

  async function load() {
    const { data, error: loadError } = await supabase
      .from("igm_listing_images")
      .select("id,storage_path,alt_text,sort_order,is_cover")
      .eq("listing_id", listingId)
      .order("sort_order", { ascending: true });
    if (loadError) setError(loadError.message);
    else setImages((data ?? []) as GalleryImage[]);
  }

  useEffect(() => { void load(); }, [listingId]);

  function chooseFiles(event: ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(event.target.files ?? []);
    setError("");
    if (images.length + selected.length > 10) {
      setError("A listing can have up to 10 images. Remove an image before adding more.");
      event.target.value = "";
      return;
    }
    const invalid = selected.find(file => !["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 10 * 1024 * 1024);
    if (invalid) {
      setError("Use JPG, PNG or WEBP images, each no larger than 10 MB.");
      event.target.value = "";
      return;
    }
    setFiles(selected);
  }

  async function upload() {
    if (!files.length) return;
    setBusy(true); setError(""); setNotice("");
    const uploaded: string[] = [];
    try {
      for (const file of files) {
        const safeName = file.name.toLowerCase().replace(/[^a-z0-9.-]+/g, "-");
        const path = ownerUserId + "/" + listingId + "/" + crypto.randomUUID() + "-" + safeName;
        const { error: uploadError } = await supabase.storage.from("igm-listing-images").upload(path, file, { cacheControl: "3600", upsert: false, contentType: file.type });
        if (uploadError) throw uploadError;
        uploaded.push(path);
        const { error: rowError } = await supabase.from("igm_listing_images").insert({
          listing_id: listingId,
          owner_user_id: ownerUserId,
          storage_path: path,
          sort_order: images.length + uploaded.length - 1,
          is_cover: images.length === 0 && uploaded.length === 1,
        });
        if (rowError) throw rowError;
      }
      setFiles([]); setNotice("Images added to your listing."); await load();
    } catch (cause) {
      if (uploaded.length) await supabase.storage.from("igm-listing-images").remove(uploaded);
      setError(cause instanceof Error ? cause.message : "Unable to upload images.");
    } finally { setBusy(false); }
  }

  async function makeCover(image: GalleryImage) {
    setBusy(true); setError(""); setNotice("");
    try {
      const { error: clearError } = await supabase.from("igm_listing_images").update({ is_cover: false }).eq("listing_id", listingId);
      if (clearError) throw clearError;
      const { error: setError } = await supabase.from("igm_listing_images").update({ is_cover: true }).eq("id", image.id);
      if (setError) throw setError;
      setNotice("Cover image updated."); await load();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to update cover image."); }
    finally { setBusy(false); }
  }

  async function move(image: GalleryImage, direction: -1 | 1) {
    const index = images.findIndex(item => item.id === image.id);
    const target = images[index + direction];
    if (!target) return;
    setBusy(true); setError("");
    try {
      const { error: firstError } = await supabase.from("igm_listing_images").update({ sort_order: target.sort_order }).eq("id", image.id);
      if (firstError) throw firstError;
      const { error: secondError } = await supabase.from("igm_listing_images").update({ sort_order: image.sort_order }).eq("id", target.id);
      if (secondError) throw secondError;
      await load(); setNotice("Photo order updated.");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to reorder photos."); }
    finally { setBusy(false); }
  }

  async function remove(image: GalleryImage) {
    if (!window.confirm("Remove this image from the listing?")) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const { error: rowError } = await supabase.from("igm_listing_images").delete().eq("id", image.id);
      if (rowError) throw rowError;
      const { error: fileError } = await supabase.storage.from("igm-listing-images").remove([image.storage_path]);
      if (fileError) throw fileError;
      const remaining = images.filter(item => item.id !== image.id);
      if (image.is_cover && remaining[0]) await makeCover(remaining[0]);
      await load(); setNotice("Image removed.");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to remove image."); }
    finally { setBusy(false); }
  }

  return <section className="mt-4 rounded-2xl border border-[#E7DCC4] bg-[#FAF6ED] p-4">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div><h3 className="font-extrabold text-[#30211D]">Product photos</h3><p className="text-xs text-[#75645B]">{images.length}/10 images · JPG, PNG or WEBP · 10 MB max each</p></div>
      {images.length > 0 && <span className="text-xs font-bold text-[#7F011F]">Cover image marked</span>}
    </div>
    {images.length > 0 && <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-5">{images.map(image => {
      const url = supabase.storage.from("igm-listing-images").getPublicUrl(image.storage_path).data.publicUrl;
      return <article key={image.id} className="overflow-hidden rounded-xl border border-[#E7DCC4] bg-white">
        <div className="relative aspect-square bg-[#EFE5D3]"><Image src={url} alt={image.alt_text || "Listing photo"} fill unoptimized className="object-cover"/></div>
        <div className="space-y-2 p-2">{image.is_cover ? <p className="text-xs font-extrabold text-[#7F011F]">Cover image</p> : <button type="button" disabled={busy} onClick={() => void makeCover(image)} className="text-xs font-bold text-[#7F011F] underline">Make cover</button>}
          <div className="flex flex-wrap gap-2"><button type="button" disabled={busy || images[0]?.id===image.id} onClick={() => void move(image,-1)} className="text-xs font-bold text-[#30211D] underline">Move left</button><button type="button" disabled={busy || images[images.length-1]?.id===image.id} onClick={() => void move(image,1)} className="text-xs font-bold text-[#30211D] underline">Move right</button></div>
          <button type="button" disabled={busy} onClick={() => void remove(image)} className="block text-xs font-semibold text-red-700 underline">Remove</button></div>
      </article>;
    })}</div>}
    <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
      <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={chooseFiles} disabled={busy || images.length >= 10} className="block w-full text-sm text-[#30211D] file:mr-3 file:rounded-full file:border-0 file:bg-[#30211D] file:px-4 file:py-2 file:font-bold file:text-white"/>
      <button type="button" onClick={() => void upload()} disabled={busy || files.length === 0} className="rounded-full bg-[#7F011F] px-5 py-2.5 text-sm font-extrabold text-white disabled:opacity-50">{busy ? "Working..." : "Upload photos"}</button>
    </div>
    {files.length > 0 && <p className="mt-2 text-xs text-[#75645B]">{files.length} photo(s) selected.</p>}
    {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
    {notice && <p role="status" className="mt-3 text-sm font-semibold text-[#7F011F]">{notice}</p>}
  </section>;
}
