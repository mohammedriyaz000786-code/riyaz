import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Check } from "lucide-react";
import { Link } from "react-router-dom";
import api from "../services/api";

export default function PricingPage() {
  const { data = [], isLoading } = useQuery({ queryKey: ["public-plans"], queryFn: async () => (await api.get("/billing/plans/")).data });
  return (
    <main className="min-h-screen bg-slate-50">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-6"><Link to="/" className="flex items-center gap-2 text-sm font-semibold"><ArrowLeft size={16}/>Back to home</Link><Link to="/login" className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold">Sign in</Link></nav>
      <section className="mx-auto max-w-6xl px-5 pb-20 pt-12"><div className="mx-auto max-w-2xl text-center"><span className="text-sm font-bold uppercase tracking-[.18em] text-emerald-800">Simple pricing</span><h1 className="mt-3 font-serif text-4xl font-bold sm:text-5xl">Choose the right plan for your team</h1><p className="mt-5 text-lg text-slate-600">Every plan starts with a 30-day trial. Upgrade or cancel whenever you need.</p></div>
        {isLoading ? <div className="mt-12 grid gap-5 md:grid-cols-3">{[1,2,3].map(i=><div key={i} className="h-96 animate-pulse rounded-lg bg-slate-200"/> )}</div> : <div className="mt-12 grid items-stretch gap-5 md:grid-cols-3">{data.map((plan: any, index:number) => <article key={plan.id} className={`relative rounded-lg border bg-white p-7 ${index===1?"border-emerald-700 shadow-xl shadow-emerald-900/10":"border-slate-200 shadow-sm"}`}>{index===1&&<span className="absolute right-5 top-5 rounded-md bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900">Most popular</span>}<h2 className="text-xl font-bold text-slate-950">{plan.name}</h2><div className="mt-7 flex min-h-16 items-end gap-2"><span className="mb-1 font-serif text-xl font-bold text-emerald-800">₹</span><span className="font-serif text-5xl font-bold leading-none tabular-nums text-slate-950">{(plan.amount_subunit / 100).toLocaleString("en-IN")}</span><span className="mb-1 rounded-md bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600">/{plan.interval}</span></div><p className="mt-5 min-h-12 text-sm leading-6 text-slate-600">{plan.description || "Everything you need to automate and manage Instagram conversations."}</p><Link className={`mt-6 block rounded-lg px-4 py-3 text-center text-sm font-bold ${index===1?"bg-emerald-800 text-white":"border border-slate-300 text-slate-800"}`} to="/register">Start with {plan.name}</Link><ul className="mt-7 space-y-3 text-sm text-slate-600"><li className="flex gap-2"><Check size={17} className="mt-0.5 text-emerald-800"/>AI-powered inbox</li><li className="flex gap-2"><Check size={17} className="mt-0.5 text-emerald-800"/>Automation workflows</li><li className="flex gap-2"><Check size={17} className="mt-0.5 text-emerald-800"/>Team collaboration</li></ul></article>)}</div>}
      </section>
    </main>
  );
}
