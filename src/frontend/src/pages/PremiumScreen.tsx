import { Button } from "@/components/ui/button";
import { useNavigate } from "@tanstack/react-router";
import { BookOpen, Check, Crown, Loader2, X, Zap } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import {
  useCreateCheckoutSession,
  useGetCallerUserProfile,
} from "../hooks/useQueries";

const freeFeatures = [
  "10 questions per day",
  "Ads every 3 questions",
  "Basic AI answers",
  "Save up to 20 answers",
];

const premiumFeatures = [
  "Unlimited questions",
  "Zero ads",
  "Faster, detailed answers",
  "Essay helper",
  "Priority support",
];

export function PremiumScreen() {
  const navigate = useNavigate();
  const { data: profile, isLoading } = useGetCallerUserProfile();
  const checkout = useCreateCheckoutSession();

  const handleCheckout = async (plan: "monthly" | "yearly") => {
    const isMonthly = plan === "monthly";
    try {
      const session = await checkout.mutateAsync([
        {
          productName: isMonthly
            ? "HomeworkAI Premium Monthly"
            : "HomeworkAI Premium Yearly",
          productDescription: isMonthly
            ? "Unlimited questions, no ads, essay helper - monthly plan"
            : "Unlimited questions, no ads, essay helper - yearly plan (save 68%)",
          currency: "usd",
          priceInCents: isMonthly ? BigInt(499) : BigInt(1900),
          quantity: BigInt(1),
        },
      ]);
      if (!session?.url) throw new Error("Missing session URL");
      window.location.href = session.url;
    } catch (err: any) {
      toast.error(err?.message || "Failed to start checkout");
    }
  };

  return (
    <div className="flex flex-col min-h-full">
      <header className="px-5 pt-12 pb-4">
        <div className="flex items-center gap-2 mb-1">
          <Crown size={22} className="text-amber-400" />
          <h1 className="font-display font-bold text-2xl">Go Premium</h1>
        </div>
        <p className="text-sm text-muted-foreground">
          Unlock your full potential
        </p>
      </header>

      <div className="flex-1 px-5 space-y-5 pb-6">
        {profile?.isPremium ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass rounded-2xl p-6 text-center space-y-4"
          >
            <div className="w-16 h-16 rounded-2xl bg-amber-400/20 flex items-center justify-center mx-auto">
              <Crown size={32} className="text-amber-400" />
            </div>
            <div>
              <h2 className="font-display font-bold text-xl mb-1">
                You&apos;re Premium! ✨
              </h2>
              <p className="text-sm text-muted-foreground">
                Enjoy unlimited questions, no ads, and all premium features.
              </p>
            </div>
            <Button
              type="button"
              data-ocid="premium.essay_button"
              onClick={() => navigate({ to: "/essay" })}
              className="w-full h-12 gradient-teal border-0 text-accent-foreground font-semibold"
            >
              <BookOpen size={18} className="mr-2" />
              Open Essay Helper
            </Button>
          </motion.div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3">
              <div className="glass rounded-2xl p-4 space-y-3">
                <p className="font-display font-bold text-sm text-muted-foreground uppercase tracking-wide">
                  Free
                </p>
                <ul className="space-y-2">
                  {freeFeatures.map((f) => (
                    <li
                      key={f}
                      className="flex items-start gap-2 text-xs text-muted-foreground"
                    >
                      <X
                        size={12}
                        className="flex-shrink-0 mt-0.5 text-destructive"
                      />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="relative rounded-2xl p-4 space-y-3 overflow-hidden gradient-orange">
                <div className="absolute inset-0 noise-bg" />
                <p className="relative font-display font-bold text-sm text-primary-foreground/80 uppercase tracking-wide">
                  Premium
                </p>
                <ul className="relative space-y-2">
                  {premiumFeatures.map((f) => (
                    <li
                      key={f}
                      className="flex items-start gap-2 text-xs text-primary-foreground"
                    >
                      <Check size={12} className="flex-shrink-0 mt-0.5" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="space-y-3"
            >
              <h2 className="font-display font-bold text-lg">
                Choose Your Plan
              </h2>

              <div className="relative glass rounded-2xl p-4 border-2 border-primary overflow-hidden">
                <div className="absolute top-3 right-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-primary text-primary-foreground px-2 py-0.5 rounded-full">
                    Best Value
                  </span>
                </div>
                <div className="mb-3">
                  <p className="font-display font-bold text-2xl">
                    $19{" "}
                    <span className="text-sm font-normal text-muted-foreground">
                      /year
                    </span>
                  </p>
                  <p className="text-xs text-primary font-semibold">
                    Save 68% vs monthly
                  </p>
                </div>
                <Button
                  type="button"
                  data-ocid="premium.yearly_button"
                  onClick={() => handleCheckout("yearly")}
                  disabled={checkout.isPending || isLoading}
                  className="w-full h-12 gradient-orange border-0 text-primary-foreground font-bold"
                >
                  {checkout.isPending ? (
                    <Loader2 size={18} className="mr-2 animate-spin" />
                  ) : (
                    <Zap size={18} className="mr-2" />
                  )}
                  Get Yearly
                </Button>
              </div>

              <div className="glass rounded-2xl p-4">
                <div className="mb-3">
                  <p className="font-display font-bold text-2xl">
                    $4.99{" "}
                    <span className="text-sm font-normal text-muted-foreground">
                      /month
                    </span>
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Cancel anytime
                  </p>
                </div>
                <Button
                  type="button"
                  data-ocid="premium.monthly_button"
                  onClick={() => handleCheckout("monthly")}
                  disabled={checkout.isPending || isLoading}
                  variant="outline"
                  className="w-full h-12 font-semibold"
                >
                  Get Monthly
                </Button>
              </div>
            </motion.div>
          </>
        )}

        <p className="text-xs text-center text-muted-foreground">
          © {new Date().getFullYear()}.{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground transition-colors"
          >
            Built with ❤️ using caffeine.ai
          </a>
        </p>
      </div>
    </div>
  );
}
