import { Button } from "@/components/ui/button";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { CheckCircle2, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { useEffect } from "react";
import { useState } from "react";
import { useActor } from "../hooks/useActor";

export function PaymentSuccess() {
  const navigate = useNavigate();
  const { actor } = useActor();
  const queryClient = useQueryClient();
  const [upgrading, setUpgrading] = useState(true);

  const search = useSearch({ strict: false }) as { session_id?: string };
  const sessionId = search?.session_id;

  useEffect(() => {
    if (!actor || !sessionId) {
      setUpgrading(false);
      return;
    }

    actor
      .getStripeSessionStatus(sessionId)
      .then((status) => {
        if (status.__kind__ === "completed" && status.completed.userPrincipal) {
          return actor.upgradeToPremium(status.completed.userPrincipal);
        }
        return actor.upgradeToPremium("");
      })
      .catch(() => {})
      .finally(() => {
        queryClient.invalidateQueries({ queryKey: ["currentUserProfile"] });
        setUpgrading(false);
      });
  }, [actor, sessionId, queryClient]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-6 py-12">
      {upgrading ? (
        <div className="text-center">
          <Loader2
            size={40}
            className="animate-spin text-primary mx-auto mb-4"
          />
          <p className="text-muted-foreground">
            Activating your premium account...
          </p>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center max-w-sm space-y-5"
        >
          <div className="w-24 h-24 rounded-3xl gradient-orange flex items-center justify-center mx-auto shadow-orange">
            <CheckCircle2 size={48} className="text-primary-foreground" />
          </div>
          <div>
            <h1 className="font-display font-bold text-3xl mb-2">
              Welcome to <span className="text-gradient-orange">Premium!</span>
            </h1>
            <p className="text-muted-foreground">
              You now have unlimited questions, no ads, and full access to the
              essay helper.
            </p>
          </div>
          <Button
            onClick={() => navigate({ to: "/" })}
            className="w-full h-12 gradient-orange border-0 text-primary-foreground font-bold"
          >
            Start Learning ✨
          </Button>
        </motion.div>
      )}
    </div>
  );
}
