import { useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";

import { CHANGED_KEYS } from "@/lib/admin-api";

/** Refreshes the admin lists and the public catalog after a change. */
export function useRefreshAll() {
  const queryClient = useQueryClient();
  return useCallback(
    () => Promise.all(CHANGED_KEYS.map((queryKey) => queryClient.invalidateQueries({ queryKey }))),
    [queryClient],
  );
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Ocorreu um erro inesperado.";
}
