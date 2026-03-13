import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen, Bookmark, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import {
  Subject,
  useDeleteSavedAnswer,
  useGetSavedAnswers,
} from "../hooks/useQueries";

const subjectFilters = [
  { label: "All", value: "all" as const, ocid: "saved.all_tab" },
  { label: "Math", value: Subject.math, ocid: "saved.math_tab" },
  { label: "Science", value: Subject.science, ocid: "saved.science_tab" },
  { label: "English", value: Subject.english, ocid: "saved.english_tab" },
  { label: "History", value: Subject.history, ocid: "saved.history_tab" },
];

const subjectBadgeClass: Record<string, string> = {
  math: "subject-math",
  science: "subject-science",
  english: "subject-english",
  history: "subject-history",
};

export function SavedScreen() {
  const { data: saved = [], isLoading } = useGetSavedAnswers();
  const deleteAnswer = useDeleteSavedAnswer();
  const [filter, setFilter] = useState<"all" | Subject>("all");

  const filtered =
    filter === "all" ? saved : saved.filter((q) => q.subject === filter);

  const handleDelete = async (id: bigint) => {
    try {
      await deleteAnswer.mutateAsync(id);
      toast.success("Answer removed");
    } catch {
      toast.error("Failed to remove answer");
    }
  };

  const formatDate = (ts: bigint) => {
    const ms = Number(ts / 1_000_000n);
    return new Date(ms).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div className="flex flex-col min-h-full">
      <header className="px-5 pt-12 pb-4">
        <div className="flex items-center gap-2 mb-1">
          <Bookmark size={20} className="text-primary" />
          <h1 className="font-display font-bold text-2xl">Saved Answers</h1>
        </div>
        <p className="text-sm text-muted-foreground">{saved.length} saved</p>
      </header>

      <div className="px-5 mb-4">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {subjectFilters.map(({ label, value, ocid }) => (
            <button
              key={value}
              type="button"
              data-ocid={ocid}
              onClick={() => setFilter(value)}
              className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                filter === value
                  ? "bg-primary text-primary-foreground"
                  : "glass text-muted-foreground hover:text-foreground"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 px-5 pb-6">
        {isLoading ? (
          <div className="space-y-3" data-ocid="saved.loading_state">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="w-full h-24 rounded-xl" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            data-ocid="saved.empty_state"
            className="flex flex-col items-center justify-center py-16 gap-4"
          >
            <div className="w-20 h-20 glass rounded-3xl flex items-center justify-center">
              <BookOpen size={32} className="text-muted-foreground" />
            </div>
            <div className="text-center">
              <p className="font-display font-semibold text-lg">
                No saved answers yet
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                {filter !== "all"
                  ? `No ${filter} answers saved`
                  : "Snap a homework question to get started"}
              </p>
            </div>
          </motion.div>
        ) : (
          <Accordion type="single" collapsible className="space-y-3">
            <AnimatePresence>
              {filtered.map((question, index) => (
                <motion.div
                  key={question.id.toString()}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ delay: index * 0.04 }}
                  data-ocid={`saved.item.${index + 1}`}
                >
                  <AccordionItem
                    value={question.id.toString()}
                    className="glass rounded-2xl border-0 overflow-hidden"
                  >
                    <AccordionTrigger className="px-4 py-3 hover:no-underline">
                      <div className="flex items-center gap-3 w-full text-left">
                        <div className="w-12 h-12 rounded-xl overflow-hidden flex-shrink-0 bg-muted">
                          <img
                            src={question.image.getDirectURL()}
                            alt="Homework"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-0.5">
                            <Badge
                              className={`${
                                subjectBadgeClass[question.subject] || ""
                              } text-white border-0 text-xs capitalize`}
                            >
                              {question.subject}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {formatDate(question.timestamp)}
                          </p>
                          <p className="text-sm font-medium truncate mt-0.5">
                            {question.answer.finalAnswer}
                          </p>
                        </div>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="px-4 pb-4">
                      <div className="space-y-3 pt-2">
                        <p className="text-sm text-foreground/90 leading-relaxed">
                          {question.answer.explanation}
                        </p>
                        {question.answer.steps.length > 0 && (
                          <ol className="space-y-1.5">
                            {question.answer.steps.map((step) => (
                              <li key={step} className="flex gap-2 text-sm">
                                <span className="flex-shrink-0 w-5 h-5 rounded-full gradient-orange flex items-center justify-center text-[10px] font-bold text-primary-foreground">
                                  {question.answer.steps.indexOf(step) + 1}
                                </span>
                                <span className="text-foreground/80 pt-0.5">
                                  {step}
                                </span>
                              </li>
                            ))}
                          </ol>
                        )}
                        <div className="rounded-xl gradient-orange p-3">
                          <p className="text-xs text-primary-foreground/80 mb-0.5">
                            Final Answer
                          </p>
                          <p className="font-bold text-primary-foreground">
                            {question.answer.finalAnswer}
                          </p>
                        </div>
                        <Button
                          type="button"
                          data-ocid={`saved.delete_button.${index + 1}`}
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDelete(question.id)}
                          disabled={deleteAnswer.isPending}
                          className="w-full"
                        >
                          <Trash2 size={14} className="mr-2" />
                          Remove
                        </Button>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                </motion.div>
              ))}
            </AnimatePresence>
          </Accordion>
        )}
      </div>
    </div>
  );
}
