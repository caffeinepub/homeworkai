import { Button } from "@/components/ui/button";
import { Brain, LogIn } from "lucide-react";
import { motion } from "motion/react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export function LoginPrompt() {
  const { login, loginStatus } = useInternetIdentity();
  const isLoggingIn = loginStatus === "logging-in";

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-6 py-12">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center max-w-sm"
      >
        <div className="mx-auto w-20 h-20 gradient-orange rounded-3xl flex items-center justify-center mb-6 shadow-orange">
          <Brain size={36} className="text-primary-foreground" />
        </div>
        <h1 className="text-3xl font-display font-bold mb-2">
          <span className="text-gradient-orange">HomeworkAI</span>
        </h1>
        <p className="text-muted-foreground mb-8">
          Sign in to snap homework, get AI explanations, and save your answers.
        </p>
        <Button
          onClick={() => login()}
          disabled={isLoggingIn}
          className="w-full h-12 text-base font-semibold gradient-orange text-primary-foreground border-0 shadow-orange"
        >
          <LogIn size={18} className="mr-2" />
          {isLoggingIn ? "Signing in..." : "Sign In to Continue"}
        </Button>
        <p className="text-xs text-muted-foreground mt-4">
          Powered by Internet Identity — secure, private sign-in.
        </p>
      </motion.div>
    </div>
  );
}
