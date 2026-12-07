import { useEffect, useRef, useState } from "react";
import { MessageCircle, X, Send } from "lucide-react";

const GREETING = "أهلاً! اسألني عن أحمد: خبرته، مشاريعه، أو إزاي تتواصل معاه.";

const SUGGESTIONS = [
  "إيه المشاريع اللي عملها؟",
  "بيشتغل بإيه من التقنيات؟",
  "إزاي أتواصل معاه؟",
];

export default function ChatWidget({ endpoint = "/api/chat" }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: "assistant", text: GREETING },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const listRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, loading, open]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  async function sendMessage(raw) {
    const text = raw.trim();
    if (!text || loading) return;

    setMessages((m) => [...m, { role: "user", text }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Request failed");

      setMessages((m) => [...m, { role: "assistant", text: data.reply }]);
    } catch {
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          text: "حصلت مشكلة. جرّب تاني بعد شوية.",
          error: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    sendMessage(input);
  }

  const showSuggestions = messages.length === 1 && !loading;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      {" "}
      {/* Chat Window */}
      {open && (
        <section
          role="dialog"
          aria-label="مساعد الموقع"
          className="flex h-[min(520px,calc(100vh-120px))] w-[min(380px,calc(100vw-40px))] flex-col overflow-hidden rounded-2xl border border-orange-100 bg-white text-gray-900 shadow-2xl dark:border-gray-700 dark:bg-gray-900 dark:text-white"
        >
          {/* Header */}
          <header className="flex items-center justify-between border-b border-orange-100 bg-orange-50 px-4 py-3 dark:border-gray-700 dark:bg-gray-800">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500 text-white">
                <MessageCircle size={21} />
              </div>

              <div>
                <h3 className="font-bold text-gray-900 dark:text-white">
                  اسأل عن أحمد
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Personal AI Assistant
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="إغلاق المحادثة"
              className="flex size-8 items-center justify-center rounded-lg text-gray-500 transition hover:bg-orange-100 hover:text-orange-600 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-orange-400"
            >
              <X size={20} />
            </button>
          </header>

          {/* Messages */}
          <div
            ref={listRef}
            aria-live="polite"
            className="flex flex-1 flex-col gap-3 overflow-y-auto bg-white p-4 dark:bg-gray-900"
          >
            {messages.map((m, i) => (
              <p
                key={i}
                dir="auto"
                className={[
                  "max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
                  m.role === "user"
                    ? "self-end rounded-br-sm bg-orange-500 text-white"
                    : "self-start rounded-bl-sm bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200",
                  m.error ? "text-red-600 dark:text-red-400" : "",
                ].join(" ")}
              >
                {m.text}
              </p>
            ))}

            {/* Loading */}
            {loading && (
              <div
                aria-label="جاري الكتابة"
                className="flex w-fit items-center gap-1 self-start rounded-xl bg-gray-100 px-4 py-3 dark:bg-gray-800"
              >
                {[0, 150, 300].map((delay) => (
                  <span
                    key={delay}
                    style={{ animationDelay: `${delay}ms` }}
                    className="size-1.5 animate-pulse rounded-full bg-orange-500 motion-reduce:animate-none"
                  />
                ))}
              </div>
            )}

            {/* Suggestions */}
            {showSuggestions && (
              <div className="mt-2 flex flex-wrap gap-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => sendMessage(s)}
                    className="rounded-full border border-orange-200 px-3 py-2 text-xs font-medium text-orange-600 transition hover:border-orange-500 hover:bg-orange-50 dark:border-gray-700 dark:text-orange-400 dark:hover:border-orange-500 dark:hover:bg-gray-800"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="flex gap-2 border-t border-gray-100 bg-white p-3 dark:border-gray-700 dark:bg-gray-900"
          >
            <input
              ref={inputRef}
              dir="auto"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={500}
              placeholder="اكتب سؤالك هنا..."
              aria-label="سؤالك"
              className="min-w-0 flex-1 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-100 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:focus:ring-orange-500/10"
            />

            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="إرسال الرسالة"
              className="flex items-center justify-center rounded-xl bg-orange-500 px-4 text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Send size={18} />
            </button>
          </form>
        </section>
      )}
      {/* Floating Button */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex items-center gap-2 rounded-full bg-orange-500 px-5 py-3 font-semibold text-white shadow-lg shadow-orange-500/25 transition hover:-translate-y-1 hover:bg-orange-600"
      >
        {open ? <X size={20} /> : <MessageCircle size={20} />}
        {open ? "إخفاء" : "اسأل المساعد"}
      </button>
    </div>
  );
}
