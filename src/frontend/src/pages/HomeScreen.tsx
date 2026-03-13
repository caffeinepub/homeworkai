import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import {
  BookOpen,
  Camera,
  FlaskConical,
  Landmark,
  LogOut,
  PenLine,
  Upload,
} from "lucide-react";
import { motion } from "motion/react";
import { useRef } from "react";
import { useAppContext } from "../context/AppContext";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { Subject } from "../hooks/useQueries";
import { useGetCallerUserProfile } from "../hooks/useQueries";

const subjects = [
  {
    subject: Subject.math,
    label: "Math",
    cls: "subject-math",
    ocid: "home.math_button",
    emoji: "∑",
  },
  {
    subject: Subject.science,
    label: "Science",
    cls: "subject-science",
    ocid: "home.science_button",
    emoji: "⚗",
  },
  {
    subject: Subject.english,
    label: "English",
    cls: "subject-english",
    ocid: "home.english_button",
    emoji: "✍",
  },
  {
    subject: Subject.history,
    label: "History",
    cls: "subject-history",
    ocid: "home.history_button",
    emoji: "🏛",
  },
];

export function HomeScreen() {
  const navigate = useNavigate();
  const { setSelectedSubject } = useAppContext();
  const { data: profile } = useGetCallerUserProfile();
  const { clear } = useInternetIdentity();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubject = (s: Subject) => {
    setSelectedSubject(s);
    navigate({ to: "/camera", search: { uploadUrl: undefined } });
  };

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    navigate({ to: "/camera", search: { uploadUrl: url } });
  };

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
  };

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.08, delayChildren: 0.1 },
    },
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
  };

  return (
    <div className="flex flex-col min-h-full">
      <header className="px-5 pt-12 pb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/assets/generated/homework-ai-logo-transparent.dim_120x120.png"
              alt="HomeworkAI logo"
              className="w-10 h-10 rounded-xl"
            />
            <div>
              <h1 className="text-xl font-display font-bold leading-none">
                <span className="text-gradient-orange">HomeworkAI</span>
              </h1>
              <p className="text-xs text-muted-foreground mt-0.5">
                {profile?.isPremium ? (
                  <span className="text-amber-400 font-semibold">
                    ✨ Premium
                  </span>
                ) : (
                  "Free Plan"
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="text-muted-foreground hover:text-foreground transition-colors p-2"
            aria-label="Sign out"
          >
            <LogOut size={18} />
          </button>
        </div>
      </header>

      <motion.div
        className="flex-1 px-5 space-y-6 pb-4"
        variants={container}
        initial="hidden"
        animate="show"
      >
        <motion.div variants={item}>
          <button
            type="button"
            data-ocid="home.snap_button"
            onClick={() =>
              navigate({ to: "/camera", search: { uploadUrl: undefined } })
            }
            className="w-full h-36 rounded-2xl gradient-orange shadow-orange flex flex-col items-center justify-center gap-2 transition-transform active:scale-[0.97] noise-bg"
          >
            <Camera size={40} className="text-primary-foreground" />
            <span className="text-xl font-display font-bold text-primary-foreground">
              Snap Homework
            </span>
            <span className="text-sm text-primary-foreground/80">
              Take a photo of your question
            </span>
          </button>
        </motion.div>

        <motion.div variants={item}>
          <button
            type="button"
            data-ocid="home.upload_button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full h-14 rounded-xl glass flex items-center justify-center gap-2 transition-colors hover:border-primary/50"
          >
            <Upload size={20} className="text-accent" />
            <span className="font-medium text-foreground">Upload Image</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleUpload}
          />
        </motion.div>

        <motion.div variants={item}>
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Quick Select Subject
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {subjects.map(({ subject, label, cls, ocid, emoji }) => (
              <motion.button
                key={subject}
                type="button"
                data-ocid={ocid}
                onClick={() => handleSubject(subject)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                className={`${cls} rounded-2xl p-4 flex flex-col items-start gap-2 text-white transition-transform`}
              >
                <span className="text-3xl">{emoji}</span>
                <span className="font-display font-bold text-lg">{label}</span>
              </motion.button>
            ))}
          </div>
        </motion.div>

        {profile && (
          <motion.div variants={item} className="flex gap-3">
            <div className="flex-1 glass rounded-xl p-3 text-center">
              <p className="text-2xl font-display font-bold text-primary">
                {profile.questionCount.toString()}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Questions Asked
              </p>
            </div>
            <div className="flex-1 glass rounded-xl p-3 text-center">
              <p className="text-2xl font-display font-bold text-accent">
                {profile.isPremium ? "∞" : "10"}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {profile.isPremium ? "Unlimited" : "Daily Limit"}
              </p>
            </div>
          </motion.div>
        )}
      </motion.div>

      <footer className="px-5 py-3 text-center">
        <p className="text-xs text-muted-foreground">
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
      </footer>
    </div>
  );
}
