import { useMutation, useQuery } from "@tanstack/react-query";
import { Check, CreditCard } from "lucide-react";
import api from "../../services/api";
import PageShell, { Card, buttonClass } from "../../components/PageShell";

export default function UpgradePage() {
  const plans = useQuery({
    queryKey: ["plans"],
    queryFn: async () => (await api.get("/billing/plans/")).data,
  });
  const checkout = useMutation({
    mutationFn: (id: string) => api.post("/billing/checkout/", { plan_id: id }),
    onError: (ex: any) => alert(ex.response?.data?.detail || "Unable to create checkout"),
  });
  return (
    <PageShell title="Upgrade plan" description="Choose the plan that matches your account, team, and automation needs.">
      <div className="grid gap-5 md:grid-cols-3">
        {plans.data?.map((p: any, index: number) => (
          <Card key={p.id} className={index === 1 ? "ring-2 ring-brand-500/20" : ""}>
            <div className="flex items-start justify-between">
              <h2 className="text-xl font-bold">{p.name}</h2>
              {index === 1 && (
                <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-bold text-brand-700">
                  Popular
                </span>
              )}
            </div>
            <p className="mt-5 text-4xl font-bold">
              ₹{(p.amount_subunit / 100).toLocaleString()}
              <span className="text-sm font-medium text-slate-400">/{p.interval}</span>
            </p>
            <p className="mt-4 min-h-12 text-sm leading-6 text-slate-500">
              {p.description || "Flexible plan for growing Instagram teams."}
            </p>
            <ul className="mt-5 space-y-3 text-sm text-slate-600">
              <li className="flex gap-2">
                <Check size={16} className="text-brand-600" />
                AI-powered inbox
              </li>
              <li className="flex gap-2">
                <Check size={16} className="text-brand-600" />
                Automation workflows
              </li>
              <li className="flex gap-2">
                <Check size={16} className="text-brand-600" />
                Usage and analytics
              </li>
            </ul>
            <button
              className={`${buttonClass} mt-6 w-full`}
              onClick={() => checkout.mutate(p.id)}
              disabled={checkout.isPending}
            >
              <CreditCard size={16} />
              {checkout.isPending ? "Preparing checkout..." : "Choose plan"}
            </button>
          </Card>
        ))}
      </div>
    </PageShell>
  );
}
