import { type ReactNode, createContext, useContext, useState } from "react";
import { Subject } from "../hooks/useQueries";

interface AppContextType {
  selectedSubject: Subject;
  setSelectedSubject: (s: Subject) => void;
  questionsSinceAd: number;
  incrementQuestionCount: () => void;
  resetAdCounter: () => void;
}

const AppContext = createContext<AppContextType>({
  selectedSubject: Subject.math,
  setSelectedSubject: () => {},
  questionsSinceAd: 0,
  incrementQuestionCount: () => {},
  resetAdCounter: () => {},
});

export function AppProvider({ children }: { children: ReactNode }) {
  const [selectedSubject, setSelectedSubject] = useState<Subject>(Subject.math);
  const [questionsSinceAd, setQuestionsSinceAd] = useState(0);

  const incrementQuestionCount = () => setQuestionsSinceAd((n) => n + 1);
  const resetAdCounter = () => setQuestionsSinceAd(0);

  return (
    <AppContext.Provider
      value={{
        selectedSubject,
        setSelectedSubject,
        questionsSinceAd,
        incrementQuestionCount,
        resetAdCounter,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  return useContext(AppContext);
}
