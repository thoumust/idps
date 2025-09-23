"use client";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";

const COURSES = [
  "BACHELOR OF SCIENCE IN",
  "BACHELOR OF ARTS IN",
  "BACHELOR OF ELEMENTARY",
];

const MAJORS = [
  "MIDWIFERY",
  "CIVIL ENGINEERING",
  "BUSINESS ADMINISTRATION",
  "HOSPITALITY MANAGEMENT",
  "ENTREPRENEURSHIP",
  "COMPUTER SCIENCE",
  "ENGLISH LANGUAGE STUDIES",
  "EDUCATION",
];

export default function StudentForm() {
  const router = useRouter();
  const safeParse = (raw: string | null): Record<string, string> => {
    if (!raw) return {};
    try {
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      const coerced: Record<string, string> = {};
      Object.keys(parsed).forEach((k) => {
        const v = parsed[k];
        coerced[k] = v === undefined || v === null ? "" : String(v);
      });
      return coerced;
    } catch {
      if (typeof window !== "undefined") {
        try { sessionStorage.removeItem("formData"); } catch {}
      }
      return {};
    }
  };

  const [form, setForm] = useState<Record<string, string>>({});

  useEffect(() => {
    // hydrate in client only with safe parse
    if (typeof window === "undefined") return;
    const stored = sessionStorage.getItem("formData");
    setForm(safeParse(stored));
  }, []);

  function update(field: string, value: string) {
    const next = { ...form, [field]: value };
    setForm(next);
    sessionStorage.setItem("formData", JSON.stringify(next));
  }

  function onNext(e: React.FormEvent) {
    e.preventDefault();
    // minimal validation
    if (!form.idNumber || !form.fullName) {
      alert("Please provide at least ID number and full name.");
      return;
    }
    router.push("/form/signature");
  }

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 text-black dark:text-white">
        <div className="flex gap-4 items-center mb-4">
          <div className="flex flex-col items-center text-sm">
            <div className="w-8 h-8 rounded-full flex items-center justify-center bg-slate-900 text-white font-black">1</div>
            <div className="mt-1 text-xs text-slate-600 font-black">Info</div>
          </div>
          <div className="flex flex-col items-center text-sm">
            <div className="w-8 h-8 rounded-full flex items-center justify-center bg-slate-100 text-slate-500">2</div>
            <div className="mt-1 text-xs font-semibold text-black dark:text-white">Signature</div>
          </div>
          <div className="flex flex-col items-center text-sm">
            <div className="w-8 h-8 rounded-full flex items-center justify-center bg-slate-100 text-slate-500">3</div>
            <div className="mt-1 text-xs font-semibold text-black dark:text-white">Review</div>
          </div>
        </div>

  <h1 className="text-2xl font-bold mb-4">Student Information</h1>
        <form onSubmit={onNext} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="flex flex-col">
            <span className="text-sm font-semibold">Date of Request</span>
            <input
              type="date"
              value={form.dateOfRequest || ""}
              onChange={(e) => update("dateOfRequest", e.target.value)}
              className="mt-1 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-slate-300 dark:bg-slate-700 dark:border-slate-600 dark:text-white font-semibold"
            />
          </label>
          <label className="flex flex-col">
            <span className="text-sm font-semibold">ID Number</span>
            <input
              type="text"
              placeholder="21-37358"
              value={form.idNumber || ""}
              onChange={(e) => update("idNumber", e.target.value)}
              className="mt-1 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-slate-300 dark:bg-slate-700 dark:border-slate-600 dark:text-white font-semibold"
            />
          </label>
        </div>

        <label className="flex flex-col">
          <span className="text-sm font-semibold">Full Name</span>
          <input
            type="text"
            placeholder="Juan G. Dela Cruz"
            value={form.fullName || ""}
            onChange={(e) => update("fullName", e.target.value)}
            className="mt-1 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-slate-300 dark:bg-slate-700 dark:border-slate-600 dark:text-white font-semibold"
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col">
            <span className="text-sm font-semibold">Course</span>
            <select
              value={form.course || ""}
              onChange={(e) => update("course", e.target.value)}
              className="mt-1 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-slate-300 dark:bg-slate-700 dark:border-slate-600 dark:text-white font-semibold"
            >
              <option value="">Select course</option>
              {COURSES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col">
            <span className="text-sm font-semibold">Major</span>
            <select
              value={form.major || ""}
              onChange={(e) => update("major", e.target.value)}
              className="mt-1 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-slate-300 dark:bg-slate-700 dark:border-slate-600 dark:text-white font-semibold"
            >
              <option value="">Select major</option>
              {MAJORS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="flex flex-col">
          <span className="text-sm font-semibold">Address</span>
          <input
            type="text"
            placeholder="sto. domingo, cabarroguis, quirino"
            value={form.address || ""}
            onChange={(e) => update("address", e.target.value)}
            className="mt-1 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-slate-300 dark:bg-slate-700 dark:border-slate-600 dark:text-white font-semibold"
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col">
            <span className="text-sm font-semibold">Birthdate</span>
            <input
              type="date"
              value={form.birthdate || ""}
              onChange={(e) => update("birthdate", e.target.value)}
              className="mt-1 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-slate-300 dark:bg-slate-700 dark:border-slate-600 dark:text-white font-semibold"
            />
          </label>
          <label className="flex flex-col">
            <span className="text-sm font-semibold">Blood Type</span>
            <input
              type="text"
              value={form.bloodType || ""}
              onChange={(e) => update("bloodType", e.target.value)}
              className="mt-1 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-slate-300 dark:bg-slate-700 dark:border-slate-600 dark:text-white font-semibold"
            />
          </label>
        </div>

        <h2 className="font-semibold">Emergency Contact</h2>
        <label className="flex flex-col">
          <span className="text-sm font-semibold">Name</span>
          <input
            type="text"
            placeholder="Juan G. Dela Cruz"
            value={form.emergencyName || ""}
            onChange={(e) => update("emergencyName", e.target.value)}
            className="mt-1 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-slate-300 dark:bg-slate-700 dark:border-slate-600 dark:text-white font-semibold"
          />
        </label>
        <label className="flex flex-col">
          <span className="text-sm font-semibold">Address</span>
          <input
            type="text"
            placeholder="sto. domingo, cabarroguis, quirino"
            value={form.emergencyAddress || ""}
            onChange={(e) => update("emergencyAddress", e.target.value)}
            className="mt-1 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-slate-300 dark:bg-slate-700 dark:border-slate-600 dark:text-white font-semibold"
          />
        </label>
        <label className="flex flex-col">
          <span className="text-sm font-semibold">Number</span>
          <input
            type="tel"
            placeholder="9123456789"
            value={form.emergencyNumber || ""}
            onChange={(e) => update("emergencyNumber", e.target.value)}
            className="mt-1 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-slate-300 dark:bg-slate-700 dark:border-slate-600 dark:text-white font-semibold"
          />
        </label>

        <div className="flex gap-3 pt-4">
          <button type="submit" className="px-4 py-2 rounded-lg font-semibold bg-slate-900 text-white">Next: Signature</button>
          <button
            type="button"
            className="px-4 py-2 rounded-lg font-semibold border border-slate-200"
            onClick={() => {
              sessionStorage.removeItem("formData");
              setForm({});
            }}
          >
            Clear
          </button>
        </div>
        </form>
      </div>
    </div>
  );
}
