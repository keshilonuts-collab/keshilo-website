import Link from "next/link";

export function PageHead({ title, sub, action }: { title: string; sub?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div><h1 className="font-display text-2xl font-bold text-forest">{title}</h1>{sub && <p className="mt-1 text-[14px] text-muted">{sub}</p>}</div>
      {action}
    </div>
  );
}

export function Flash({ ok, error }: { ok?: string; error?: string }) {
  if (!ok && !error) return null;
  return <p role={error ? "alert" : "status"} className={`mb-5 rounded-xl px-4 py-3 text-[14px] font-medium ${error ? "bg-red-50 text-red-800" : "bg-emerald-50 text-emerald-900"}`}>{error || ok}</p>;
}

export function Panel({ title, children, className = "", action }: { title?: string; children: React.ReactNode; className?: string; action?: React.ReactNode }) {
  return (
    <section className={`rounded-2xl border border-line bg-white p-4 sm:p-5 ${className}`}>
      {(title || action) && <div className="mb-4 flex items-center justify-between gap-3">{title && <h2 className="font-display text-[15px] font-bold text-forest">{title}</h2>}{action}</div>}
      {children}
    </section>
  );
}

export function Field({ label, name, hint, className = "", ...rest }: { label: string; name: string; hint?: string; className?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className={className}>
      <label htmlFor={`f-${name}`} className="label">{label}</label>
      <input id={`f-${name}`} name={name} className="field py-2.5" {...rest} />
      {hint && <p className="mt-1 text-[12px] text-muted">{hint}</p>}
    </div>
  );
}

export function TextArea({ label, name, className = "", ...rest }: { label: string; name: string; className?: string } & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <div className={className}>
      <label htmlFor={`f-${name}`} className="label">{label}</label>
      <textarea id={`f-${name}`} name={name} className="field py-2.5" rows={3} {...rest} />
    </div>
  );
}

export function Select({ label, name, options, className = "", ...rest }: { label: string; name: string; options: Array<[string, string]>; className?: string } & React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className={className}>
      <label htmlFor={`f-${name}`} className="label">{label}</label>
      <select id={`f-${name}`} name={name} className="field py-2.5" {...rest}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
    </div>
  );
}

export function Check({ label, name, defaultChecked }: { label: string; name: string; defaultChecked?: boolean }) {
  return <label className="flex min-h-[40px] items-center gap-2 text-[14px]"><input type="checkbox" name={name} defaultChecked={defaultChecked} className="h-4 w-4 accent-[#173A26]" />{label}</label>;
}

export function Badge({ children, tone = "bg-gray-100 text-gray-700" }: { children: React.ReactNode; tone?: string }) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[12px] font-semibold ${tone}`}>{children}</span>;
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="rounded-xl border border-dashed border-line p-8 text-center text-[14px] text-muted">{children}</p>;
}

export function Table({ head, children }: { head: string[]; children: React.ReactNode }) {
  return (
    <div className="-mx-4 overflow-x-auto sm:mx-0">
      <table className="w-full min-w-[640px] text-left text-[14px]">
        <thead><tr className="border-b border-line text-[12px] uppercase tracking-wide text-muted">{head.map((h) => <th key={h} className="px-3 py-2 font-semibold">{h}</th>)}</tr></thead>
        <tbody className="divide-y divide-line">{children}</tbody>
      </table>
    </div>
  );
}

export function LinkBtn({ href, children, variant = "primary" }: { href: string; children: React.ReactNode; variant?: "primary" | "outline" }) {
  return <Link href={href} className={`${variant === "primary" ? "btn-primary" : "btn-outline"} min-h-[42px] px-5 text-[14px]`}>{children}</Link>;
}
