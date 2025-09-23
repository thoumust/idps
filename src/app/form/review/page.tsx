"use client";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";

export default function ReviewPage() {
  const router = useRouter();
  const [form, setForm] = useState<Record<string, unknown>>({});

  useEffect(() => {
    const safeParse = (raw: string | null) => {
      if (!raw) return {};
      try { return JSON.parse(raw); } catch { try { sessionStorage.removeItem("formData"); } catch {} return {}; }
    };
    const stored = sessionStorage.getItem("formData");
    setForm(safeParse(stored));
  }, []);

  async function submit() {
    // Post to placeholder API
    await fetch(`/api/submit`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(form),
    });
    sessionStorage.removeItem("formData");
    router.push("/form/done");
  }

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 text-black dark:text-white">
        <div className="flex gap-4 items-center mb-4">
          <div className="flex flex-col items-center text-sm">
            <div className="w-8 h-8 rounded-full flex items-center justify-center bg-slate-100 text-slate-500">1</div>
            <div className="mt-1 text-xs font-semibold text-black dark:text-white">Info</div>
          </div>
          <div className="flex flex-col items-center text-sm">
            <div className="w-8 h-8 rounded-full flex items-center justify-center bg-slate-100 text-slate-500">2</div>
            <div className="mt-1 text-xs font-semibold text-black dark:text-white">Signature</div>
          </div>
          <div className="flex flex-col items-center text-sm">
            <div className="w-8 h-8 rounded-full flex items-center justify-center bg-slate-900 text-white font-semibold">3</div>
            <div className="mt-1 text-xs font-semibold text-black dark:text-white">Review</div>
          </div>
        </div>

        <h1 className="text-2xl font-bold mb-4">Review & Confirm</h1>
        <pre className="bg-white p-4 rounded border max-h-[60vh] overflow-auto">{JSON.stringify(form, null, 2)}</pre>
        <div className="flex gap-3 mt-4">
          <button className="px-4 py-2 rounded-lg font-bold border border-slate-200" onClick={() => router.push('/form')}>Edit</button>
          <button className="px-4 py-2 rounded-lg font-bold bg-slate-900 text-white" onClick={submit}>Submit</button>
        </div>
      </div>
    </div>
  );
}
