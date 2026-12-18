import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, Inbox, Paperclip, Send, UserRoundCheck } from "lucide-react";
import api from "../../services/api";
import PageShell, {
  buttonClass,
  inputClass,
} from "../../components/PageShell";

export default function InboxPage() {
  const qc = useQueryClient();
  const [selected, setSelected] = useState<string | null>(null);
  const [body, setBody] = useState("");
  const conversations = useQuery({
    queryKey: ["conversations"],
    queryFn: async () => (await api.get("/conversations/")).data.results || [],
  });
  const messages = useQuery({
    queryKey: ["messages", selected],
    queryFn: async () =>
      selected
        ? (await api.get(`/conversations/${selected}/messages/`)).data.results ||
          []
        : [],
    enabled: !!selected,
  });
  const send = useMutation({
    mutationFn: (text: string) =>
      api.post(`/conversations/${selected}/messages/`, { body: text }),
    onSuccess: () => {
      setBody("");
      qc.invalidateQueries({ queryKey: ["messages", selected] });
    },
  });
  const takeover = useMutation({
    mutationFn: (resume: boolean) =>
      api.post(`/conversations/${selected}/takeover/`, { resume }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["conversations"] }),
  });
  const selectedConversation = conversations.data?.find(
    (conversation: any) => conversation.id === selected,
  );
  const conversationName =
    selectedConversation?.customer_display_name ||
    selectedConversation?.customer_external_id ||
    "Conversation";

  return (
    <PageShell
      title="Inbox"
      description="Manage customer conversations and human handovers."
      action={
        <button
          className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold shadow-sm"
          onClick={() => takeover.mutate(false)}
          disabled={!selected}
        >
          <UserRoundCheck size={16} />
          Take over
        </button>
      }
    >
      <div className="grid min-h-[65vh] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_12px_32px_rgba(15,23,42,.04)] dark:border-slate-800 dark:bg-slate-900 lg:min-h-[620px] lg:grid-cols-[320px_minmax(0,1fr)]">
        <aside
          className={`${selected ? "hidden" : "flex"} min-h-0 flex-col border-b border-slate-200 lg:flex lg:border-b-0 lg:border-r dark:border-slate-800`}
        >
          <div className="flex h-14 shrink-0 items-center border-b border-slate-100 px-4 dark:border-slate-800">
            <p className="text-sm font-bold">Conversations</p>
            <span className="ml-auto rounded-full bg-slate-100 px-2 py-1 text-xs text-slate-500">
              {conversations.data?.length || 0}
            </span>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto p-2 lg:max-h-[550px]">
            {conversations.data?.map((conversation: any) => (
              <button
                key={conversation.id}
                onClick={() => setSelected(conversation.id)}
                className={`mb-1 w-full rounded-xl p-3 text-left transition ${
                  selected === conversation.id
                    ? "bg-brand-50 ring-1 ring-brand-100"
                    : "hover:bg-slate-50 dark:hover:bg-slate-800"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-100 to-violet-200 text-xs font-bold text-brand-700">
                    {(
                      conversation.customer_display_name ||
                      conversation.customer_external_id ||
                      "U"
                    )
                      .charAt(0)
                      .toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">
                      {conversation.customer_display_name ||
                        conversation.customer_external_id}
                    </p>
                    <p className="mt-1 truncate text-xs text-slate-500">
                      {conversation.last_message_preview || "No messages yet"}
                    </p>
                  </div>
                  {conversation.unread_count > 0 && (
                    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-600 text-[10px] text-white">
                      {conversation.unread_count}
                    </span>
                  )}
                </div>
              </button>
            ))}
            {!conversations.data?.length && (
              <div className="py-14 text-center">
                <Inbox className="mx-auto text-slate-300" size={36} />
                <p className="mt-3 text-sm text-slate-500">
                  No conversations yet
                </p>
              </div>
            )}
          </div>
        </aside>

        <section
          className={`${selected ? "flex" : "hidden"} min-h-[65vh] min-w-0 flex-col lg:flex`}
        >
          <div className="flex h-14 shrink-0 items-center gap-2 border-b border-slate-100 px-3 dark:border-slate-800 sm:px-5">
            <button
              type="button"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-slate-500 hover:bg-slate-100 lg:hidden dark:hover:bg-slate-800"
              onClick={() => setSelected(null)}
              aria-label="Back to conversations"
            >
              <ChevronLeft size={20} />
            </button>
            <p className="truncate text-sm font-bold">
              {selected ? conversationName : "Select a conversation"}
            </p>
          </div>
          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4 sm:p-5">
            {messages.data?.map((message: any) => (
              <div
                key={message.id}
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-6 sm:max-w-[76%] ${
                  message.direction === "outgoing" ||
                  message.sender_type === "human"
                    ? "ml-auto rounded-tr-md bg-brand-600 text-white"
                    : "rounded-tl-md bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                }`}
              >
                <p className="break-words">{message.body}</p>
              </div>
            ))}
            {selected && !messages.data?.length && (
              <p className="text-center text-sm text-slate-400">
                No messages in this conversation.
              </p>
            )}
            {!selected && (
              <div className="grid h-full place-items-center">
                <div className="text-center">
                  <Inbox className="mx-auto text-slate-300" size={42} />
                  <p className="mt-3 text-sm text-slate-500">
                    Choose a conversation to start replying
                  </p>
                </div>
              </div>
            )}
          </div>
          {selected && (
            <form
              className="flex shrink-0 items-center gap-2 border-t border-slate-100 p-3 dark:border-slate-800 sm:p-4"
              onSubmit={(event) => {
                event.preventDefault();
                if (body.trim()) send.mutate(body);
              }}
            >
              <button
                type="button"
                className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-slate-200 text-slate-400"
                aria-label="Attach file"
              >
                <Paperclip size={18} />
              </button>
              <input
                className={`${inputClass} min-w-0 flex-1`}
                value={body}
                onChange={(event) => setBody(event.target.value)}
                placeholder="Write a reply..."
              />
              <button
                className={buttonClass}
                disabled={!body.trim() || send.isPending}
                aria-label={send.isPending ? "Sending reply" : "Send reply"}
              >
                <Send size={16} />
                <span className="hidden sm:inline">Send</span>
              </button>
            </form>
          )}
        </section>
      </div>
    </PageShell>
  );
}
