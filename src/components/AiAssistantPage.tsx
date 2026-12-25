import React, { useState, useRef, useEffect } from "react";
import { Client } from "@gradio/client";
import { Bot, Send, Loader2, Trash2, Volume2, Copy } from "lucide-react";
import { SugarLog, HealthGoals } from "../types";

// Change this to your Space: "username/space-name"
const SPACE_ID = "EmmanuelHardey/Nutrifact";

interface Props { logs: SugarLog[]; goals: HealthGoals; }
interface Message { role: "user" | "assistant"; text: string; isError?: boolean; }

const STARTERS = [
  { lang: "English", q: "How much sugar is in Fanta Orange?" },
  { lang: "Yorùbá", q: "Bawo nu suga to wa ninu Fanta Orange she po to?" },
  { lang: "Hausa", q: "Sukari nawa ne a cikin Fanta Orange?" },
  { lang: "Igbo", q: "Shuga ole dị na Fanta Orange?" },
];

export default function AiAssistantPage(_props: Props) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [question, setQuestion] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages, sending]);

  const add = (m: Message) => setMessages((prev) => [...prev, m]);

  const ask = async (input: string) => {
    const text = input.trim();
    if (!text || sending) return;
    add({ role: "user", text });
    setQuestion("");
    setSending(true);
    try {
      // Called from the visitor's browser, so each visitor uses their own GPU quota
      const client = await Client.connect(SPACE_ID);
      const result = await client.predict("/ask", [text]);
      add({ role: "assistant", text: String((result.data as unknown[])[0]) });
    } catch (error) {
      console.error(error);
      add({
        role: "assistant",
        isError: true,
        text: "NutriFact could not answer just now. The daily free limit may be used up, or the service may be starting. Please try again later.",
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6" id="ai-assistant-view">
      <div className="bg-gradient-to-r from-emerald-600 to-teal-600 p-8 rounded-3xl text-white shadow-lg">
        <h1 className="flex items-center gap-2 font-display font-bold text-3xl">
          <Bot className="w-8 h-8" /> Ask NutriFact
        </h1>
        <p className="mt-2 text-emerald-50">
          Ask about sugary drinks, sugar and your health, or Nigeria’s sugar tax, in English, Yorùbá, Hausa or Igbo.
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 space-y-4">
        <div className="flex flex-wrap gap-2">
          {STARTERS.map((s) => (
            <button key={s.lang} onClick={() => ask(s.q)} disabled={sending}
              className="text-sm px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-left disabled:opacity-50">
              <b>{s.lang}:</b> {s.q}
            </button>
          ))}
        </div>

        <div className="min-h-64 max-h-[28rem] overflow-y-auto space-y-3" aria-live="polite">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap ${
                m.role === "user" ? "bg-emerald-600 text-white"
                : m.isError ? "bg-amber-50 text-amber-900"
                : "bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100"}`}>
                {m.text}
                {m.role === "assistant" && !m.isError && (
                  <div className="flex gap-3 mt-2 opacity-70">
                    <button aria-label="Copy answer" onClick={() => navigator.clipboard?.writeText(m.text)}><Copy className="w-4 h-4" /></button>
                    <button aria-label="Read aloud" onClick={() => window.speechSynthesis?.speak(new SpeechSynthesisUtterance(m.text))}><Volume2 className="w-4 h-4" /></button>
                  </div>
                )}
              </div>
            </div>
          ))}
          {sending && (
            <p className="flex items-center gap-2 text-sm text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin" /> Checking the facts… this can take a little while.
            </p>
          )}
          <div ref={bottomRef} />
        </div>

        <form className="flex gap-2" onSubmit={(e: React.FormEvent) => { e.preventDefault(); ask(question); }}>
          <input value={question} onChange={(e) => setQuestion(e.target.value)} maxLength={500}
            placeholder="Type one full question"
            className="flex-1 min-w-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-4 py-3 text-slate-900 dark:text-white" />
          <button type="submit" disabled={sending || !question.trim()} aria-label="Send"
            className="rounded-xl bg-emerald-600 text-white px-4 disabled:opacity-50"><Send className="w-5 h-5" /></button>
          <button type="button" onClick={() => setMessages([])} aria-label="Clear chat"
            className="rounded-xl border border-slate-300 dark:border-slate-700 px-3 text-slate-500"><Trash2 className="w-5 h-5" /></button>
        </form>

        <p className="text-xs text-slate-500">
          Each question is answered on its own, so include the drink’s name. AI can make mistakes: check the pack label and speak to a health worker about your health.
          N-ATLaS is an initiative of the Federal Ministry of Communications, Innovation and Digital Economy, and powered by Awarri Technologies.
        </p>
      </div>
    </div>
  );
}
