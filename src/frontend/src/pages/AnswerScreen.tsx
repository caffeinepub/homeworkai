import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Bookmark, BookmarkCheck, RotateCcw } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { AdBanner } from "../components/AdBanner";
import { useAppContext } from "../context/AppContext";
import {
  useGetCallerUserProfile,
  useGetQuestion,
  useSaveAnswer,
} from "../hooks/useQueries";

const subjectColors: Record<string, string> = {
  math: "subject-math",
  science: "subject-science",
  english: "subject-english",
  history: "subject-history",
};

interface AnswerScreenProps {
  questionId: string;
}

export function AnswerScreen({ questionId }: AnswerScreenProps) {
  const navigate = useNavigate();
  const { questionsSinceAd, resetAdCounter } = useAppContext();
  const { data: profile } = useGetCallerUserProfile();
  const saveAnswer = useSaveAnswer();
  const [showAd, setShowAd] = useState(
    !profile?.isPremium && questionsSinceAd > 0 && questionsSinceAd % 3 === 0,
  );

  let qId: bigint | null = null;
  try {
    qId = BigInt(questionId);
  } catch {
    qId = null;
  }

  const { data: question, isLoading, isError } = useGetQuestion(qId);

  const handleSave = async () => {
    if (!question) return;
    try {
      await saveAnswer.mutateAsync(question.id);
      toast.success("Answer saved!");
    } catch (err: any) {
      toast.error(err?.message || "Failed to save");
    }
  };

  const handleAdClose = () => {
    resetAdCounter();
    setShowAd(false);
  };

  if (isLoading || !question) {
    return (
      <div
        className="flex flex-col min-h-full"
        data-ocid="answer.loading_state"
      >
        <header className="px-5 pt-10 pb-4 flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate({ to: "/" })}
            className="w-9 h-9 glass rounded-xl flex items-center justify-center"
          >
            <ArrowLeft size={18} />
          </button>
          <h1 className="font-display font-bold text-xl">AI Answer</h1>
        </header>
        <div className="flex-1 px-5 space-y-4">
          <Skeleton className="w-full h-48 rounded-2xl" />
          <Skeleton className="w-3/4 h-6 rounded-lg" />
          <Skeleton className="w-full h-20 rounded-xl" />
          <Skeleton className="w-full h-32 rounded-xl" />
          <Skeleton className="w-full h-16 rounded-xl" />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center min-h-full px-5">
        <p className="text-destructive mb-4">Failed to load answer</p>
        <Button type="button" onClick={() => navigate({ to: "/" })}>
          Go Home
        </Button>
      </div>
    );
  }

  const imageUrl = question.image.getDirectURL();

  return (
    <div className="flex flex-col min-h-full">
      <header className="px-5 pt-10 pb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate({ to: "/" })}
            className="w-9 h-9 glass rounded-xl flex items-center justify-center"
          >
            <ArrowLeft size={18} />
          </button>
          <h1 className="font-display font-bold text-xl">AI Answer</h1>
        </div>
        <Badge
          className={`${subjectColors[question.subject] || ""} text-white border-0 capitalize`}
        >
          {question.subject}
        </Badge>
      </header>

      <div className="flex-1 px-5 space-y-4 pb-6">
        {showAd && <AdBanner onClose={handleAdClose} />}

        {imageUrl && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            className="rounded-2xl overflow-hidden border border-border"
          >
            <img
              src={imageUrl}
              alt="Homework question"
              className="w-full h-auto"
            />
          </motion.div>
        )}

        {question.description && (
          <p className="text-sm text-muted-foreground italic">
            "{question.description}"
          </p>
        )}

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="glass rounded-2xl p-4 space-y-2"
        >
          <h2 className="font-display font-bold text-base flex items-center gap-2">
            <span className="text-primary">✦</span> Explanation
          </h2>
          <p className="text-sm text-foreground/90 leading-relaxed">
            {question.answer.explanation}
          </p>
        </motion.div>

        {question.answer.steps.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="glass rounded-2xl p-4 space-y-3"
          >
            <h2 className="font-display font-bold text-base flex items-center gap-2">
              <span className="text-accent">◈</span> Step-by-Step
            </h2>
            <ol className="space-y-2">
              {question.answer.steps.map((step) => (
                <li key={step} className="flex gap-3 text-sm">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full gradient-orange flex items-center justify-center text-xs font-bold text-primary-foreground">
                    {question.answer.steps.indexOf(step) + 1}
                  </span>
                  <span className="text-foreground/90 leading-relaxed pt-0.5">
                    {step}
                  </span>
                </li>
              ))}
            </ol>
          </motion.div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="rounded-2xl gradient-orange p-4 shadow-orange"
        >
          <h2 className="font-display font-bold text-sm text-primary-foreground/80 mb-1">
            Final Answer
          </h2>
          <p className="font-bold text-primary-foreground text-lg leading-relaxed">
            {question.answer.finalAnswer}
          </p>
        </motion.div>

        <div className="flex gap-3">
          <Button
            type="button"
            data-ocid="answer.save_button"
            onClick={handleSave}
            disabled={saveAnswer.isPending || question.saved}
            variant="outline"
            className="flex-1 h-12"
          >
            {question.saved ? (
              <>
                <BookmarkCheck size={18} className="mr-2 text-primary" /> Saved
              </>
            ) : (
              <>
                <Bookmark size={18} className="mr-2" /> Save Answer
              </>
            )}
          </Button>
          <Button
            type="button"
            data-ocid="answer.ask_another_button"
            onClick={() =>
              navigate({ to: "/camera", search: { uploadUrl: undefined } })
            }
            className="flex-1 h-12 gradient-orange border-0 text-primary-foreground font-semibold"
          >
            <RotateCcw size={18} className="mr-2" /> Ask Another
          </Button>
        </div>
      </div>
    </div>
  );
}
