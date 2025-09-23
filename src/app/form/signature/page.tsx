"use client";
import { useRef, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function SignaturePage() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const drawing = useRef(false);
  const router = useRouter();

  useEffect(() => {
    const canvas = canvasRef.current!;
    // responsive canvas based on container width
    const rect = canvas.parentElement!.getBoundingClientRect();
    canvas.width = Math.min(900, Math.max(400, rect.width - 20));
    canvas.height = 200;
    const ctx = canvas.getContext("2d")!;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "#000";
    ctxRef.current = ctx;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  function start(e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) {
    drawing.current = true;
    const pt = getPoint(e);
    ctxRef.current!.beginPath();
    ctxRef.current!.moveTo(pt.x, pt.y);
  }

  function move(e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) {
    if (!drawing.current) return;
    const pt = getPoint(e);
    ctxRef.current!.lineTo(pt.x, pt.y);
    ctxRef.current!.stroke();
  }

  function end() {
    drawing.current = false;
  }

  function getPoint(e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) {
    const rect = canvasRef.current!.getBoundingClientRect();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    if ((e as any).nativeEvent?.touches && (e as any).nativeEvent.touches[0]) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const t = (e as any).nativeEvent.touches[0];
      return { x: t.clientX - rect.left, y: t.clientY - rect.top };
    }
    // Mouse event
    return { x: (e as React.MouseEvent).clientX - rect.left, y: (e as React.MouseEvent).clientY - rect.top };
  }

  async function save() {
    const canvas = canvasRef.current!;
    const dataUrl = canvas.toDataURL("image/png");
    const safeParse = (raw: string | null) => {
      if (!raw) return {};
      try { return JSON.parse(raw); } catch { try { sessionStorage.removeItem("formData"); } catch {} return {}; }
    };
  const formData: Record<string, unknown> = safeParse(sessionStorage.getItem("formData"));
    const id = formData.idNumber || `unsigned`;
    // send to API
    await fetch(`/api/signature`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id, dataUrl }),
    });
    router.push("/form/review");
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
            <div className="w-8 h-8 rounded-full flex items-center justify-center bg-slate-900 text-white font-semibold">2</div>
            <div className="mt-1 text-xs font-semibold text-black dark:text-white">Signature</div>
          </div>
          <div className="flex flex-col items-center text-sm">
            <div className="w-8 h-8 rounded-full flex items-center justify-center bg-slate-100 text-slate-500">3</div>
            <div className="mt-1 text-xs font-semibold text-black dark:text-white">Review</div>
          </div>
        </div>

  <h1 className="text-2xl font-bold mb-4">Signature</h1>
  <p className="mb-2 text-sm text-slate-600 font-semibold">Draw your signature below (will be saved as your ID number.png)</p>
        <div className="border p-2 bg-white">
          <canvas
            ref={canvasRef}
            style={{ width: '100%', height: 200 }}
            onMouseDown={start}
            onMouseMove={move}
            onMouseUp={end}
            onMouseLeave={end}
            onTouchStart={start}
            onTouchMove={move}
            onTouchEnd={end}
          />
        </div>
        <div className="flex gap-3 mt-4">
          <button className="px-4 py-2 rounded-lg font-bold bg-slate-900 text-white" onClick={save}>Next: Review</button>
          <button
            className="px-4 py-2 rounded-lg font-bold border border-slate-200"
            onClick={() => {
              const canvas = canvasRef.current!;
              const ctx = ctxRef.current!;
              ctx.clearRect(0, 0, canvas.width, canvas.height);
              ctx.fillStyle = "#fff";
              ctx.fillRect(0, 0, canvas.width, canvas.height);
            }}
          >
            Clear
          </button>
        </div>
      </div>
    </div>
  );
}
