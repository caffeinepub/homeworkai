import { Button } from "@/components/ui/button";
import { useNavigate } from "@tanstack/react-router";
import { XCircle } from "lucide-react";
import { motion } from "motion/react";

export function PaymentFailure() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-6 py-12">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center max-w-sm space-y-5"
      >
        <div className="w-24 h-24 rounded-3xl bg-destructive/20 flex items-center justify-center mx-auto">
          <XCircle size={48} className="text-destructive" />
        </div>
        <div>
          <h1 className="font-display font-bold text-3xl mb-2">
            Payment Cancelled
          </h1>
          <p className="text-muted-foreground">
            No worries! Your payment was not completed. You can try again
            anytime.
          </p>
        </div>
        <div className="space-y-3 w-full">
          <Button
            onClick={() => navigate({ to: "/premium" })}
            className="w-full h-12 gradient-orange border-0 text-primary-foreground font-bold"
          >
            Try Again
          </Button>
          <Button
            variant="outline"
            onClick={() => navigate({ to: "/" })}
            className="w-full h-12"
          >
            Go Home
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
