"use client";

import { useCallback, useEffect, useState } from "react";
import ImageUpload from "../../../../components/common/ImageUpload";
import { AdminInput, AdminNotice, AdminSwitch, AdminTextarea } from "../../../../components/admin/ui/AdminFormControls";
import { DEFAULT_HOME_CONTENT } from "../../../../lib/home/home-defaults";
import { apiRequest } from "../../../../lib/api-client";
import type {
  HomeBrandsContent,
  HomeContent,
  HomeHeroContent,
  HomeRecognitionItem,
  HomeRecognitionsContent,
  HomeSectionKey,
  HomeServiceItem,
  WhatWeDoContent,
  WhyWttContent,
  WhyWttItem,
  HomeBrandItem,
} from "../../../../types/home";
import { CheckCircle2, ChevronRight, Eye, Loader2, Save, TriangleAlert } from "lucide-react";
import Link from "next/link";

type SectionInfo = { key: HomeSectionKey; title: string; description: string };
const sections: SectionInfo[] = [
  { key: "hero", title: "Hero", description: "Opening banner and showreel" },
  { key: "what-we-do", title: "What We Do", description: "Expertise cards and feature image" },
  { key: "why-wtt", title: "Why WTT", description: "Positioning and principles" },
  { key: "brands", title: "Brands", description: "Client logos and introduction" },
  { key: "recognitions", title: "Recognitions", description: "Awards carousel" },
];

export default function HomeAdminPage({ initialSection }: { initialSection: HomeSectionKey }) {
  const [data, setData] = useState<HomeContent>(DEFAULT_HOME_CONTENT);
  const [activeSection, setActiveSection] = useState<HomeSectionKey>(initialSection);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadContent = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const result = await apiRequest<HomeContent>("/api/home-sections?admin=true", { cache: "no-store" });
      if (!result.data) throw new Error("Homepage content was not returned.");
      setData(result.data);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load homepage content.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // This effect loads the server-managed homepage content on entry.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadContent();
  }, [loadContent]);

  const updateSection = (section: HomeSectionKey, patch: object) => {
    setData((current) => ({
      ...current,
      [section]: { ...current[section], ...patch },
    }));
    setMessage("");
  };

  const saveSection = async () => {
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const result = await apiRequest<{ section: HomeSectionKey; content: HomeContent[HomeSectionKey] }>("/api/home-sections", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section: activeSection, content: data[activeSection] }),
      });
      if (!result.data) throw new Error("Saved homepage content was not returned.");
      updateSection(activeSection, result.data.content);
      setMessage("Section saved. The public homepage will show the updated content.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Unable to save this section.");
    } finally {
      setSaving(false);
    }
  };

  const selected = sections.find((section) => section.key === activeSection)!;

  return (
    <div className="min-h-screen bg-white p-4 text-slate-900 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-[1500px]">
        <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#007aff]">Website Content / Home Page</p>
            <h1 className="mt-2 text-3xl font-bold">Home Page Sections</h1>
            <p className="mt-2 text-sm text-slate-500">Edit one section at a time. Save a section to publish its content to the homepage.</p>
          </div>
          <Link href="/" target="_blank" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50">
            <Eye size={16} /> View website
          </Link>
        </header>

        {error && <AdminNotice tone="error" className="mb-5 flex items-start gap-2"><TriangleAlert size={17} className="mt-0.5 shrink-0" />{error}</AdminNotice>}
        {message && <AdminNotice tone="success" className="mb-5 flex items-start gap-2"><CheckCircle2 size={17} className="mt-0.5 shrink-0" />{message}</AdminNotice>}

        <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
          <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-2">
            {sections.map((section) => {
              const active = section.key === activeSection;
              return <button key={section.key} type="button" onClick={() => { setActiveSection(section.key); setError(""); setMessage(""); }} className={`mb-1 flex w-full items-center justify-between rounded-xl p-3 text-left transition ${active ? "bg-blue-50 text-[#007aff]" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"}`}>
                <span><span className="block text-sm font-semibold">{section.title}</span><span className="mt-1 block text-xs text-slate-500">{section.description}</span></span>
                <ChevronRight size={16} className={active ? "text-[#007aff]" : "text-slate-400"} />
              </button>;
            })}
          </aside>

          <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-5">
              <div><h2 className="text-xl font-bold">{selected.title}</h2><p className="mt-1 text-sm text-slate-500">{selected.description}</p></div>
              <button type="button" onClick={saveSection} disabled={saving || loading} className="inline-flex items-center gap-2 rounded-xl bg-[#007aff] px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-50">
                {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}{saving ? "Saving…" : "Save section"}
              </button>
            </div>

            {loading ? <div className="flex min-h-64 items-center justify-center gap-2 text-sm text-slate-500"><Loader2 size={18} className="animate-spin" />Loading homepage content…</div> : (
              <>
                {activeSection === "hero" && <HeroEditor content={data.hero} onChange={(patch) => updateSection("hero", patch)} />}
                {activeSection === "what-we-do" && <WhatWeDoEditor content={data["what-we-do"]} onChange={(patch) => updateSection("what-we-do", patch)} />}
                {activeSection === "why-wtt" && <WhyWttEditor content={data["why-wtt"]} onChange={(patch) => updateSection("why-wtt", patch)} />}
                {activeSection === "brands" && <BrandsEditor content={data.brands} onChange={(patch) => updateSection("brands", patch)} />}
                {activeSection === "recognitions" && <RecognitionsEditor content={data.recognitions} onChange={(patch) => updateSection("recognitions", patch)} />}
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, placeholder = "" }: { label: string; value: string; onChange: (value: string) => void; placeholder?: string }) {
  return <AdminInput label={label} value={value} onChange={onChange} placeholder={placeholder} />;
}

function TextArea({ label, value, onChange, rows = 4 }: { label: string; value: string; onChange: (value: string) => void; rows?: number }) {
  return <AdminTextarea label={label} value={value} onChange={onChange} rows={rows} />;
}

function ActiveToggle({ value, onChange }: { value: boolean; onChange: (value: boolean) => void }) {
  return <div className="rounded-xl border border-slate-200 bg-slate-50 p-4"><AdminSwitch label="Show this section" description="Turn off to hide it from the public homepage." checked={value} onChange={onChange} /></div>;
}

function ItemActions({ onAdd, onRemove, addLabel }: { onAdd: () => void; onRemove: () => void; addLabel: string }) {
  return <div className="flex flex-wrap gap-2"><button type="button" onClick={onAdd} className="rounded-lg border border-[#007aff]/35 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-[#007aff]/10">{addLabel}</button><button type="button" onClick={onRemove} className="rounded-lg border border-red-400/25 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-400/10">Remove item</button></div>;
}

function HeroEditor({ content, onChange }: { content: HomeHeroContent; onChange: (patch: Partial<HomeHeroContent>) => void }) {
  return <div className="space-y-6"><div className="grid gap-5 md:grid-cols-2"><Field label="Eyebrow" value={content.eyebrow} onChange={(eyebrow) => onChange({ eyebrow })} /><Field label="Headline" value={content.headline} onChange={(headline) => onChange({ headline })} /><Field label="Accent text" value={content.accentText} onChange={(accentText) => onChange({ accentText })} /><Field label="Scroll prompt" value={content.scrollText} onChange={(scrollText) => onChange({ scrollText })} /></div><TextArea label="Description" value={content.description} onChange={(description) => onChange({ description })} /><div className="grid gap-5 md:grid-cols-2"><Field label="Desktop showreel video URL" value={content.backgroundVideo} onChange={(backgroundVideo) => onChange({ backgroundVideo })} /><Field label="Mobile showreel video URL" value={content.mobileBackgroundVideo} onChange={(mobileBackgroundVideo) => onChange({ mobileBackgroundVideo })} /></div><ActiveToggle value={content.isActive} onChange={(isActive) => onChange({ isActive })} /></div>;
}

function WhatWeDoEditor({ content, onChange }: { content: WhatWeDoContent; onChange: (patch: Partial<WhatWeDoContent>) => void }) {
  const updateService = (index: number, patch: Partial<HomeServiceItem>) => onChange({ services: content.services.map((item, i) => i === index ? { ...item, ...patch } : item) });
  return <div className="space-y-7"><div className="grid gap-5 md:grid-cols-2"><Field label="Headline" value={content.headlineLine1} onChange={(headlineLine1) => onChange({ headlineLine1 })} /><Field label="Headline accent" value={content.headlineAccent} onChange={(headlineAccent) => onChange({ headlineAccent })} /></div><div className="grid gap-5 md:grid-cols-2"><TextArea label="Intro paragraph" value={content.paragraphs[0] || ""} onChange={(value) => onChange({ paragraphs: [value, content.paragraphs[1] || ""] })} /><TextArea label="Supporting paragraph" value={content.paragraphs[1] || ""} onChange={(value) => onChange({ paragraphs: [content.paragraphs[0] || "", value] })} /></div><div className="grid gap-5 md:grid-cols-2"><div><ImageUpload value={content.image} onChange={(image) => onChange({ image })} folder="home" label="Section image" recommendedText="Upload a JPG, PNG or WEBP image up to 5 MB." /></div><div className="space-y-5"><Field label="Image eyebrow" value={content.imageEyebrow} onChange={(imageEyebrow) => onChange({ imageEyebrow })} /><Field label="Image caption" value={content.imageCaption} onChange={(imageCaption) => onChange({ imageCaption })} /><Field label="Image title" value={content.imageTitle} onChange={(imageTitle) => onChange({ imageTitle })} /><Field label="Image accent" value={content.imageAccent} onChange={(imageAccent) => onChange({ imageAccent })} /><Field label="Image lower line" value={content.imageBottomLine} onChange={(imageBottomLine) => onChange({ imageBottomLine })} /><Field label="Bottom text" value={content.bottomText} onChange={(bottomText) => onChange({ bottomText })} /></div></div><div className="space-y-4"><div><h3 className="font-semibold">Expertise cards</h3><p className="mt-1 text-xs text-slate-500">These cards appear in the What We Do section.</p></div>{content.services.map((item, index) => <div key={`${item.number}-${index}`} className="space-y-4 rounded-xl border border-slate-200 p-4"><div className="grid gap-4 md:grid-cols-[100px_1fr]"><Field label="Number" value={item.number} onChange={(number) => updateService(index, { number })} /><Field label="Title" value={item.title} onChange={(title) => updateService(index, { title })} /></div><TextArea label="Description" value={item.description} onChange={(description) => updateService(index, { description })} rows={3} /><ItemActions addLabel="Add expertise card" onAdd={() => onChange({ services: [...content.services, { number: String(content.services.length + 1).padStart(2, "0"), title: "", description: "" }] })} onRemove={() => onChange({ services: content.services.filter((_, i) => i !== index) })} /></div>)}</div><ActiveToggle value={content.isActive} onChange={(isActive) => onChange({ isActive })} /></div>;
}

function WhyWttEditor({ content, onChange }: { content: WhyWttContent; onChange: (patch: Partial<WhyWttContent>) => void }) {
  const updateItem = (index: number, patch: Partial<WhyWttItem>) => onChange({ philosophyItems: content.philosophyItems.map((item, i) => i === index ? { ...item, ...patch } : item) });
  return <div className="space-y-7"><div className="grid gap-5 md:grid-cols-3"><Field label="Headline line 1" value={content.headingLine1} onChange={(headingLine1) => onChange({ headingLine1 })} /><Field label="Headline line 2" value={content.headingLine2} onChange={(headingLine2) => onChange({ headingLine2 })} /><Field label="Headline accent" value={content.headingAccent} onChange={(headingAccent) => onChange({ headingAccent })} /></div><Field label="Lead" value={content.lead} onChange={(lead) => onChange({ lead })} /><TextArea label="Description" value={content.description} onChange={(description) => onChange({ description })} /><div className="space-y-4"><h3 className="font-semibold">Principles</h3>{content.philosophyItems.map((item, index) => <div key={`${item.id}-${index}`} className="space-y-4 rounded-xl border border-slate-200 p-4"><div className="grid gap-4 md:grid-cols-[100px_1fr]"><Field label="Number" value={item.number} onChange={(number) => updateItem(index, { number, id: number })} /><Field label="Title" value={item.title} onChange={(title) => updateItem(index, { title })} /></div><Field label="Lead" value={item.lead} onChange={(lead) => updateItem(index, { lead })} /><TextArea label="Description" value={item.description} onChange={(description) => updateItem(index, { description })} rows={3} /><ItemActions addLabel="Add principle" onAdd={() => onChange({ philosophyItems: [...content.philosophyItems, { id: String(content.philosophyItems.length + 1).padStart(2, "0"), number: String(content.philosophyItems.length + 1).padStart(2, "0"), title: "", lead: "", description: "" }] })} onRemove={() => onChange({ philosophyItems: content.philosophyItems.filter((_, i) => i !== index) })} /></div>)}</div><ActiveToggle value={content.isActive} onChange={(isActive) => onChange({ isActive })} /></div>;
}

function BrandsEditor({ content, onChange }: { content: HomeBrandsContent; onChange: (patch: Partial<HomeBrandsContent>) => void }) {
  const updateBrand = (index: number, patch: Partial<HomeBrandItem>) => onChange({ brands: content.brands.map((item, i) => i === index ? { ...item, ...patch } : item) });
  return <div className="space-y-7"><div className="grid gap-5 md:grid-cols-3"><Field label="Heading line 1" value={content.headingLine1} onChange={(headingLine1) => onChange({ headingLine1 })} /><Field label="Heading line 2" value={content.headingLine2} onChange={(headingLine2) => onChange({ headingLine2 })} /><Field label="Heading accent" value={content.headingAccent} onChange={(headingAccent) => onChange({ headingAccent })} /></div><Field label="Lead" value={content.lead} onChange={(lead) => onChange({ lead })} /><TextArea label="Description" value={content.description} onChange={(description) => onChange({ description })} /><Field label="Bottom statement" value={content.totalLabel} onChange={(totalLabel) => onChange({ totalLabel })} /><div className="space-y-4"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-semibold">Brand logos</h3><button type="button" onClick={() => onChange({ brands: [...content.brands, { id: crypto.randomUUID(), name: "", logo: "", isActive: true }] })} className="rounded-lg border border-[#007aff]/35 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-[#007aff]/10">Add brand</button></div>{content.brands.map((item, index) => <div key={item.id || index} className="grid gap-4 rounded-xl border border-slate-200 p-4 md:grid-cols-[1fr_1fr_auto]"><Field label="Brand name" value={item.name} onChange={(name) => updateBrand(index, { name })} /><div><ImageUpload value={item.logo} onChange={(logo) => updateBrand(index, { logo })} folder="home" label="Brand logo" aspectClassName="aspect-[2/1]" /></div><div className="flex items-end gap-3"><label className="mb-2 flex items-center gap-2 text-xs text-slate-600"><input type="checkbox" checked={item.isActive} onChange={(event) => updateBrand(index, { isActive: event.target.checked })} className="accent-[#007aff]" />Visible</label><button type="button" onClick={() => onChange({ brands: content.brands.filter((_, i) => i !== index) })} className="self-end rounded-lg border border-red-400/25 px-3 py-2 text-xs text-red-700 hover:bg-red-400/10">Remove</button></div></div>)}</div><ActiveToggle value={content.isActive} onChange={(isActive) => onChange({ isActive })} /></div>;
}

function RecognitionsEditor({ content, onChange }: { content: HomeRecognitionsContent; onChange: (patch: Partial<HomeRecognitionsContent>) => void }) {
  const updateRecognition = (index: number, patch: Partial<HomeRecognitionItem>) => onChange({ recognitions: content.recognitions.map((item, i) => i === index ? { ...item, ...patch } : item) });
  return <div className="space-y-7"><div className="grid gap-5 md:grid-cols-2"><Field label="Heading line 1" value={content.headingLine1} onChange={(headingLine1) => onChange({ headingLine1 })} /><Field label="Heading line 2" value={content.headingLine2} onChange={(headingLine2) => onChange({ headingLine2 })} /></div><TextArea label="Lead" value={content.lead} onChange={(lead) => onChange({ lead })} /><TextArea label="Description" value={content.description} onChange={(description) => onChange({ description })} /><div className="space-y-4"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-semibold">Awards</h3><button type="button" onClick={() => onChange({ recognitions: [...content.recognitions, { id: crypto.randomUUID(), award: "", organization: "", title: "", image: "", isActive: true }] })} className="rounded-lg border border-[#007aff]/35 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-[#007aff]/10">Add award</button></div>{content.recognitions.map((item, index) => <div key={item.id || index} className="grid gap-4 rounded-xl border border-slate-200 p-4 lg:grid-cols-[1fr_1fr_1fr_1fr_auto]"><Field label="Award name" value={item.award} onChange={(award) => updateRecognition(index, { award })} /><Field label="Organization" value={item.organization} onChange={(organization) => updateRecognition(index, { organization })} /><Field label="Award title" value={item.title} onChange={(title) => updateRecognition(index, { title })} /><div><ImageUpload value={item.image} onChange={(image) => updateRecognition(index, { image })} folder="home" label="Award image" /><label className="mt-3 flex items-center gap-2 text-xs text-slate-600"><input type="checkbox" checked={item.isActive} onChange={(event) => updateRecognition(index, { isActive: event.target.checked })} className="accent-[#007aff]" />Visible</label></div><button type="button" onClick={() => onChange({ recognitions: content.recognitions.filter((_, i) => i !== index) })} className="self-end rounded-lg border border-red-400/25 px-3 py-2 text-xs text-red-700 hover:bg-red-400/10">Remove</button></div>)}</div><ActiveToggle value={content.isActive} onChange={(isActive) => onChange({ isActive })} /></div>;
}
