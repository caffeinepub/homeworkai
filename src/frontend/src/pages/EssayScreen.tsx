import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  CheckCircle2,
  FileText,
  Loader2,
  XCircle,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { EssayFeedback } from "../backend";
import {
  useGetCallerUserProfile,
  useGetEssayFeedback,
} from "../hooks/useQueries";

export function EssayScreen() {
  const navigate = useNavigate();
  const { data: profile, isLoading: profileLoading } =
    useGetCallerUserProfile();
  const getFeedback = useGetEssayFeedback();
  const [essayText, setEssayText] = useState("");
  const [feedback, setFeedback] = useState<EssayFeedback | null>(null);

  if (!profileLoading && profile && !profile.isPremium) {
    navigate({ to: "/premium" });
    return null;
  }

  const handleSubmit = async () => {
    if (!essayText.trim()) {
      toast.error("Please enter your essay text");
      return;
    }
    try {
      const result = await getFeedback.mutateAsync(essayText);
      setFeedback(result);
    } catch (err: any) {
      toast.error(err?.message || "Failed to analyze essay");
    }
  };

  const score = feedback?.overallScore ?? 0;
  const scoreColor =
    score >= 80
      ? "text-green-400"
      : score >= 60
        ? "text-amber-400"
        : "text-red-400";

  return (
    <div className="flex flex-col min-h-full">
      <header className="px-5 pt-10 pb-4 flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate({ to: "/premium" })}
          className="w-9 h-9 glass rounded-xl flex items-center justify-center"
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="font-display font-bold text-xl">Essay Helper</h1>
          <p className="text-xs text-amber-400 font-semibold">
            ✨ Premium Feature
          </p>
        </div>
      </header>

      <div className="flex-1 px-5 space-y-4 pb-6">
        <div className="space-y-2">
          <label
            htmlFor="essay-input"
            className="text-sm font-medium text-muted-foreground flex items-center gap-2"
          >
            <FileText size={14} /> Your Essay
          </label>
          <Textarea
            id="essay-input"
            data-ocid="essay.textarea"
            placeholder="Paste your essay here... The AI will analyze it and provide detailed feedback."
            value={essayText}
            onChange={(e) => setEssayText(e.target.value)}
            className="min-h-40 resize-none text-sm"
          />
          <p className="text-xs text-muted-foreground text-right">
            {essayText.length} chars
          </p>
        </div>

        <Button
          type="button"
          data-ocid="essay.submit_button"
          onClick={handleSubmit}
          disabled={!essayText.trim() || getFeedback.isPending}
          className="w-full h-12 gradient-teal border-0 text-accent-foreground font-bold"
        >
          {getFeedback.isPending ? (
            <>
              <Loader2 size={18} className="mr-2 animate-spin" />
              Analyzing Essay...
            </>
          ) : (
            "Analyze Essay ✨"
          )}
        </Button>

        {getFeedback.isPending && (
          <div data-ocid="essay.loading_state" className="space-y-3">
            <Skeleton className="w-full h-20 rounded-xl" />
            <Skeleton className="w-3/4 h-6 rounded-lg" />
            <Skeleton className="w-full h-32 rounded-xl" />
          </div>
        )}

        <AnimatePresence>
          {feedback && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <div className="glass rounded-2xl p-5 text-center">
                <p className="text-sm text-muted-foreground mb-2">
                  Overall Score
                </p>
                <p className={`text-5xl font-display font-bold ${scoreColor}`}>
                  {feedback.overallScore}
                  <span className="text-xl text-muted-foreground">/100</span>
                </p>
                <Progress value={feedback.overallScore} className="mt-3 h-2" />
              </div>

              <div className="glass rounded-2xl p-4">
                <h3 className="font-display font-bold text-sm mb-2">
                  Overall Comments
                </h3>
                <p className="text-sm text-foreground/90 leading-relaxed">
                  {feedback.comments}
                </p>
              </div>

              {feedback.strengths.length > 0 && (
                <div className="glass rounded-2xl p-4 space-y-2">
                  <h3 className="font-display font-bold text-sm flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-green-400" />{" "}
                    Strengths
                  </h3>
                  <ul className="space-y-1.5">
                    {feedback.strengths.map((s) => (
                      <li key={s} className="flex gap-2 text-sm">
                        <span className="text-green-400 mt-0.5">✓</span>
                        <span className="text-foreground/90">{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {feedback.improvements.length > 0 && (
                <div className="glass rounded-2xl p-4 space-y-2">
                  <h3 className="font-display font-bold text-sm flex items-center gap-2">
                    <XCircle size={16} className="text-amber-400" /> Areas to
                    Improve
                  </h3>
                  <ul className="space-y-1.5">
                    {feedback.improvements.map((imp) => (
                      <li key={imp} className="flex gap-2 text-sm">
                        <span className="text-amber-400 mt-0.5">→</span>
                        <span className="text-foreground/90">{imp}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
