import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  type EssayFeedback,
  type Question,
  type ShoppingItem,
  Subject,
  type UserProfile,
} from "../backend";
import { useActor } from "./useActor";

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ["currentUserProfile"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useGetSavedAnswers() {
  const { actor, isFetching } = useActor();
  return useQuery<Question[]>({
    queryKey: ["savedAnswers"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getSavedAnswers();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetQuestion(questionId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery<Question>({
    queryKey: ["question", questionId?.toString()],
    queryFn: async () => {
      if (!actor || questionId === null) throw new Error("Not ready");
      return actor.getQuestion(questionId);
    },
    enabled: !!actor && !isFetching && questionId !== null,
  });
}

export function useSubmitQuestion() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      subject,
      imageBytes,
      description,
    }: {
      subject: Subject;
      imageBytes: Uint8Array<ArrayBuffer>;
      description: string | null;
    }) => {
      if (!actor) throw new Error("Not authenticated");
      const { ExternalBlob } = await import("../backend");
      const blob = ExternalBlob.fromBytes(imageBytes);
      const result = await actor.submitQuestion(subject, blob, description);
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["currentUserProfile"] });
    },
  });
}

export function useSaveAnswer() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (questionId: bigint) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.saveAnswer(questionId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["savedAnswers"] });
      queryClient.invalidateQueries({ queryKey: ["question"] });
    },
  });
}

export function useDeleteSavedAnswer() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (questionId: bigint) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.deleteSavedAnswer(questionId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["savedAnswers"] });
    },
  });
}

export function useGetEssayFeedback() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async (essayText: string): Promise<EssayFeedback> => {
      if (!actor) throw new Error("Not authenticated");
      return actor.getEssayFeedback(essayText);
    },
  });
}

export type CheckoutSession = {
  id: string;
  url: string;
};

export function useCreateCheckoutSession() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async (items: ShoppingItem[]): Promise<CheckoutSession> => {
      if (!actor) throw new Error("Actor not available");
      const baseUrl = `${window.location.protocol}//${window.location.host}`;
      const successUrl = `${baseUrl}/payment-success`;
      const cancelUrl = `${baseUrl}/payment-failure`;
      const result = await actor.createCheckoutSession(
        items,
        successUrl,
        cancelUrl,
      );
      const session = JSON.parse(result) as CheckoutSession;
      if (!session?.url) throw new Error("Stripe session missing url");
      return session;
    },
  });
}

export function useCreateUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (isPremium: boolean) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.createUserProfile(isPremium);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["currentUserProfile"] });
    },
  });
}

export { Subject };
