import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FileText, Plus, Upload } from "lucide-react";
import api from "../../services/api";
import PageShell, { Card, Field, inputClass, buttonClass } from "../../components/PageShell";

export default function KnowledgePage() {
  const qc = useQueryClient();
  const items = useQuery({
    queryKey: ["knowledge"],
    queryFn: async () => (await api.get("/knowledge/")).data.results || [],
  });
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const add = useMutation({
    mutationFn: async (): Promise<any> => {
      if (file) {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("title", title);
        return api.post("/knowledge/upload/", fd);
      }
      return api.post("/knowledge/", { title, content });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["knowledge"] });
      setTitle("");
      setContent("");
      setFile(null);
    },
  });
  return (
    <PageShell
      title="Knowledge base"
      description="Add trusted business information for accurate and consistent AI replies."
      action={
        <button
          className={buttonClass}
          onClick={() => add.mutate()}
          disabled={!title || (!content && !file) || add.isPending}
        >
          <Plus size={16} />
          {add.isPending ? "Adding..." : "Add knowledge"}
        </button>
      }
    >
      <div className="grid gap-5 lg:grid-cols-[400px_1fr]">
        <Card title="Add knowledge">
          <Field label="Title">
            <input
              className={inputClass}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Shipping policy"
            />
          </Field>
          <div className="mt-4">
            <Field label="Text content">
              <textarea
                className={inputClass}
                rows={6}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Paste FAQs, policies, products, or services..."
              />
            </Field>
          </div>
          <div className="mt-4">
            <Field label="Upload document">
              <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-slate-300 px-4 py-4 text-sm font-normal text-slate-500 hover:border-brand-300 hover:bg-brand-50/30">
                <Upload size={18} />
                {file ? file.name : "Choose a PDF, DOCX, TXT, or MD file"}
                <input
                  className="hidden"
                  type="file"
                  accept=".txt,.md,.pdf,.doc,.docx"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                />
              </label>
            </Field>
          </div>
        </Card>
        <Card title="Knowledge sources">
          {items.data?.length ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {items.data.map((i: any) => (
                <div
                  key={i.id}
                  className="rounded-2xl border border-slate-200 p-4 dark:border-slate-700"
                >
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-600">
                    <FileText size={18} />
                  </span>
                  <p className="mt-4 truncate font-bold">{i.title}</p>
                  <p className="mt-1 text-xs capitalize text-slate-500">
                    {i.status || i.source_type || "Text source"}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-10 text-center">
              <FileText className="mx-auto text-slate-300" size={40} />
              <p className="mt-3 text-sm font-semibold">No knowledge sources yet</p>
              <p className="mt-1 text-xs text-slate-500">
                Add content to help the AI respond accurately.
              </p>
            </div>
          )}
        </Card>
      </div>
    </PageShell>
  );
}
