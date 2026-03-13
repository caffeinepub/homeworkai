import { X } from "lucide-react";
import { useState } from "react";

interface AdBannerProps {
  onClose: () => void;
}

export function AdBanner({ onClose }: AdBannerProps) {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  const handleClose = () => {
    setDismissed(true);
    onClose();
  };

  return (
    <div
      data-ocid="answer.ad_banner"
      className="w-full rounded-xl border border-border overflow-hidden animate-slide-up"
      style={{ background: "oklch(0.19 0.02 255)" }}
    >
      <div className="flex items-center justify-between px-3 py-1.5 border-b border-border">
        <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium">
          Advertisement
        </span>
        <button
          type="button"
          onClick={handleClose}
          className="text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Close ad"
        >
          <X size={14} />
        </button>
      </div>
      <div className="p-4 flex items-center gap-4">
        <div className="w-16 h-16 rounded-lg gradient-orange flex items-center justify-center flex-shrink-0">
          <span className="text-2xl">📚</span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-foreground leading-tight">
            Upgrade to HomeworkAI Premium
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">
            No ads, unlimited questions, essay helper
          </p>
          <a
            href="/premium"
            className="inline-block mt-2 text-xs font-semibold text-primary underline"
          >
            Learn more →
          </a>
        </div>
      </div>
    </div>
  );
}
