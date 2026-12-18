import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Building2, Save } from "lucide-react";
import api from "../../services/api";
import PageShell, { Card, Field, inputClass, buttonClass } from "../../components/PageShell";

export default function SettingsPage() {
  const qc = useQueryClient();
  const org = useQuery({
    queryKey: ["organization"],
    queryFn: async () => (await api.get("/organizations/current/")).data,
  });
  const [form, setForm] = useState<any>({});
  useEffect(() => {
    if (org.data) setForm(org.data);
  }, [org.data]);
  const save = useMutation({
    mutationFn: () =>
      api.patch("/organizations/current/", {
        name: form.name,
        timezone: form.timezone,
        brand_name: form.brand_name,
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["organization"] }),
  });
  return (
    <PageShell
      title="Workspace settings"
      description="Configure organization details and regional preferences."
      action={
        <button
          className={buttonClass}
          onClick={() => save.mutate()}
          disabled={save.isPending}
        >
          <Save size={16} />
          {save.isPending ? "Saving..." : "Save changes"}
        </button>
      }
    >
      <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
        <Card title="Organization profile">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Organization name">
              <input
                className={inputClass}
                value={form.name || ""}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </Field>
            <Field label="Brand name">
              <input
                className={inputClass}
                value={form.brand_name || ""}
                onChange={(e) => setForm({ ...form, brand_name: e.target.value })}
              />
            </Field>
            <Field label="Timezone">
              <select
                className={inputClass}
                value={form.timezone || "UTC"}
                onChange={(e) => setForm({ ...form, timezone: e.target.value })}
              >
                <option value="UTC">UTC</option>
                <option value="Asia/Kolkata">Asia/Kolkata</option>
                <option value="America/New_York">America/New_York</option>
                <option value="Europe/London">Europe/London</option>
              </select>
            </Field>
          </div>
        </Card>
        <Card title="Workspace">
          <div className="text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-brand-100 to-violet-200 text-brand-700">
              <Building2 size={24} />
            </span>
            <p className="mt-4 text-sm font-bold">
              {form.name || "Your organization"}
            </p>
            <p className="mt-1 text-xs text-slate-500">Private shared workspace</p>
          </div>
        </Card>
      </div>
    </PageShell>
  );
}
