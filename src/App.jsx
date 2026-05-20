import { useState } from "react";
import { AGENT_PIPELINE } from "./constants/agents.js";
import { runOrchestrator } from "./lib/agents/orchestrator.js";
import { runPipeline } from "./lib/runPipeline.js";
import { specToMarkdown } from "./lib/markdown.js";

import AgentBadge from "./components/AgentBadge.jsx";
import PhaseTracker from "./components/PhaseTracker.jsx";
import ErrorBanner from "./components/ErrorBanner.jsx";
import WelcomeScreen from "./components/screens/WelcomeScreen.jsx";
import InterviewScreen from "./components/screens/InterviewScreen.jsx";
import PipelineScreen from "./components/screens/PipelineScreen.jsx";
import DocumentScreen from "./components/screens/DocumentScreen.jsx";

const MAX_INTERVIEW_ROUNDS = 2;

export default function App() {
  const [phase, setPhase] = useState("welcome");
  const [description, setDescription] = useState("");
  const [conversation, setConversation] = useState([]);
  const [currentQuestions, setCurrentQuestions] = useState([]);
  const [currentAnswers, setCurrentAnswers] = useState({});
  const [round, setRound] = useState(0);
  const [summary, setSummary] = useState("");

  const [agentStatus, setAgentStatus] = useState({});
  const [agentErrors, setAgentErrors] = useState({});
  const [spec, setSpec] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [copyToast, setCopyToast] = useState(false);

  function reportError(message) {
    setError(message);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function startInterview() {
    if (!description.trim()) return;
    setError(null);
    setLoading(true);
    try {
      const result = await runOrchestrator(description, []);
      setSummary(result.summary || "");
      if (result.status === "ready") {
        setPhase("pipeline");
        executePipeline(description, []);
      } else {
        setCurrentQuestions(result.questions || []);
        setCurrentAnswers({});
        setPhase("interview");
      }
    } catch (e) {
      console.error("[startInterview]", e);
      reportError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function submitAnswers() {
    setError(null);
    setLoading(true);
    try {
      const askText = currentQuestions
        .map((q, i) => `${i + 1}. ${q.question}`)
        .join("\n");
      const ansText = currentQuestions
        .map((q, i) => `${i + 1}. ${currentAnswers[q.id] || "(לא ענה)"}`)
        .join("\n");
      const newConvo = [
        ...conversation,
        { role: "assistant", content: askText },
        { role: "user", content: ansText },
      ];
      setConversation(newConvo);
      const newRound = round + 1;
      setRound(newRound);

      if (newRound >= MAX_INTERVIEW_ROUNDS) {
        setPhase("pipeline");
        executePipeline(description, newConvo);
        return;
      }

      const result = await runOrchestrator(description, newConvo);
      setSummary(result.summary || summary);
      if (result.status === "ready") {
        setPhase("pipeline");
        executePipeline(description, newConvo);
      } else {
        setCurrentQuestions(result.questions || []);
        setCurrentAnswers({});
      }
    } catch (e) {
      console.error("[submitAnswers]", e);
      reportError(e.message);
    } finally {
      setLoading(false);
    }
  }

  function forceGenerate() {
    setError(null);
    setPhase("pipeline");
    executePipeline(description, conversation);
  }

  async function executePipeline(desc, convo) {
    const initial = {};
    AGENT_PIPELINE.forEach((a) => (initial[a.id] = "pending"));
    setAgentStatus(initial);
    setAgentErrors({});
    setSpec(null);

    try {
      await runPipeline({
        description: desc,
        conversation: convo,
        onAgentStart: (id) =>
          setAgentStatus((s) => ({ ...s, [id]: "running" })),
        onAgentDone: (id, partialSpec) => {
          setAgentStatus((s) => ({ ...s, [id]: "done" }));
          setSpec(partialSpec);
        },
        onAgentError: (id, err) => {
          setAgentStatus((s) => ({ ...s, [id]: "error" }));
          setAgentErrors((errs) => ({
            ...errs,
            [id]: err?.message || "שגיאה לא ידועה",
          }));
        },
      });
      setTimeout(() => setPhase("document"), 700);
    } catch (e) {
      console.error("[executePipeline] fatal:", e);
      reportError(e.message || "Pipeline נכשל");
    }
  }

  function copyMarkdown() {
    navigator.clipboard.writeText(specToMarkdown(spec || {}));
    setCopyToast(true);
    setTimeout(() => setCopyToast(false), 1800);
  }

  function downloadMarkdown() {
    const blob = new Blob([specToMarkdown(spec || {})], {
      type: "text/markdown;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "system-specification.md";
    a.click();
    URL.revokeObjectURL(url);
  }

  function reset() {
    setPhase("welcome");
    setDescription("");
    setConversation([]);
    setCurrentQuestions([]);
    setCurrentAnswers({});
    setRound(0);
    setSummary("");
    setSpec(null);
    setAgentStatus({});
    setAgentErrors({});
    setError(null);
  }

  function retryPipeline() {
    executePipeline(description, conversation);
  }
  
  return (
    <div className="min-h-screen w-full relative">
      <div className="relative z-10">
        <header className="border-b border-rule bg-paper">
          <div className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 border-2 border-ink flex items-center justify-center relative">
                <span className="text-ink text-xl font-display font-bold">
                  א
                </span>
                <div className="absolute -bottom-1 -end-1 w-3 h-3 bg-accent" />
              </div>
              <div>
                <div className="text-xl text-ink leading-tight font-display font-bold">
                  מנתח מערכות מידע
                </div>
                <div className="text-[10px] text-ink-mute tracking-widest3 uppercase font-mono">
                  Hybrid Multi-Agent System Analyst
                </div>
              </div>
            </div>
            <div className="hidden md:flex items-center gap-3">
              <AgentBadge role="openai" small />
              <span className="text-ink-subtle">+</span>
              <AgentBadge role="claude" small />
            </div>
          </div>
          <PhaseTracker activePhase={phase} />
        </header>

        <ErrorBanner message={error} onClose={() => setError(null)} />

        <main className="max-w-6xl mx-auto px-6 py-10">
          {phase === "welcome" && (
            <WelcomeScreen
              description={description}
              setDescription={setDescription}
              onSubmit={startInterview}
              loading={loading}
            />
          )}

          {phase === "interview" && (
            <InterviewScreen
              summary={summary}
              round={round}
              questions={currentQuestions}
              answers={currentAnswers}
              setAnswers={setCurrentAnswers}
              onSubmit={submitAnswers}
              onForceGenerate={forceGenerate}
              loading={loading}
            />
          )}

          {phase === "pipeline" && (
            <PipelineScreen
              agentStatus={agentStatus}
              agentErrors={agentErrors}
              spec={spec}
              onRetry={retryPipeline}
              onReset={reset}
            />
          )}

          {phase === "document" && (
            <DocumentScreen
              spec={spec}
              onCopy={copyMarkdown}
              onDownload={downloadMarkdown}
              onReset={reset}
              copyToast={copyToast}
            />
          )}
        </main>

        <footer className="border-t border-rule mt-16">
          <div className="max-w-6xl mx-auto px-6 py-6 flex items-center justify-between text-xs text-ink-mute">
            <div className="font-mono">
              ANALYZE → SPECIFY → VALIDATE → DESIGN → DOCUMENT
            </div>
            <div>· · ·</div>
          </div>
        </footer>
      </div>
    </div>
  );
}
