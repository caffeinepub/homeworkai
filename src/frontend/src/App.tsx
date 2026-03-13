import { Toaster } from "@/components/ui/sonner";
import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { useCallback, useEffect } from "react";
import { AppShell } from "./components/AppShell";
import { LoginPrompt } from "./components/LoginPrompt";
import { AppProvider } from "./context/AppContext";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import {
  useCreateUserProfile,
  useGetCallerUserProfile,
} from "./hooks/useQueries";
import { AnswerScreen } from "./pages/AnswerScreen";
import { CameraScreen } from "./pages/CameraScreen";
import { EssayScreen } from "./pages/EssayScreen";
import { HomeScreen } from "./pages/HomeScreen";
import { PaymentFailure } from "./pages/PaymentFailure";
import { PaymentSuccess } from "./pages/PaymentSuccess";
import { PremiumScreen } from "./pages/PremiumScreen";
import { SavedScreen } from "./pages/SavedScreen";

function RootLayout() {
  const { identity, isInitializing } = useInternetIdentity();
  const isAuthenticated = !!identity;
  const createProfile = useCreateUserProfile();
  const { data: profile, isFetched, isLoading } = useGetCallerUserProfile();

  const doCreateProfile = useCallback(() => {
    createProfile.mutate(false);
  }, [createProfile]);

  useEffect(() => {
    if (
      isAuthenticated &&
      isFetched &&
      profile === null &&
      !createProfile.isPending
    ) {
      doCreateProfile();
    }
  }, [
    isAuthenticated,
    isFetched,
    profile,
    createProfile.isPending,
    doCreateProfile,
  ]);

  if (isInitializing || isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginPrompt />;
  }

  return <Outlet />;
}

function WithNav({ children }: { children: React.ReactNode }) {
  return <AppShell showNav>{children}</AppShell>;
}

function NoNav({ children }: { children: React.ReactNode }) {
  return <AppShell showNav={false}>{children}</AppShell>;
}

const rootRoute = createRootRoute({ component: RootLayout });

const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: () => (
    <WithNav>
      <HomeScreen />
    </WithNav>
  ),
});

const cameraRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/camera",
  validateSearch: (search: Record<string, unknown>) => ({
    uploadUrl:
      typeof search.uploadUrl === "string" ? search.uploadUrl : undefined,
  }),
  component: function CameraRoute() {
    const search = cameraRoute.useSearch();
    return (
      <NoNav>
        <CameraScreen uploadUrl={search.uploadUrl} />
      </NoNav>
    );
  },
});

const answerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/answer/$questionId",
  component: function AnswerRoute() {
    const { questionId } = answerRoute.useParams();
    return (
      <NoNav>
        <AnswerScreen questionId={questionId} />
      </NoNav>
    );
  },
});

const savedRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/saved",
  component: () => (
    <WithNav>
      <SavedScreen />
    </WithNav>
  ),
});

const premiumRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/premium",
  component: () => (
    <WithNav>
      <PremiumScreen />
    </WithNav>
  ),
});

const essayRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/essay",
  component: () => (
    <NoNav>
      <EssayScreen />
    </NoNav>
  ),
});

const paymentSuccessRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/payment-success",
  validateSearch: (search: Record<string, unknown>) => ({
    session_id:
      typeof search.session_id === "string" ? search.session_id : undefined,
  }),
  component: () => <PaymentSuccess />,
});

const paymentFailureRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/payment-failure",
  component: () => <PaymentFailure />,
});

const routeTree = rootRoute.addChildren([
  homeRoute,
  cameraRoute,
  answerRoute,
  savedRoute,
  premiumRoute,
  essayRoute,
  paymentSuccessRoute,
  paymentFailureRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <AppProvider>
      <RouterProvider router={router} />
      <Toaster richColors position="top-center" />
    </AppProvider>
  );
}
