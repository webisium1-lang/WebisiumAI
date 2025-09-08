import { useQuery } from "@tanstack/react-query";
import { getQueryFn } from "@/lib/queryClient";
import type { User } from "@shared/schema";

export function useAuth() {
  const { data: user, isLoading, error } = useQuery<User>({
    queryKey: ["/api/auth/user"],
    queryFn: getQueryFn({ on401: "returnNull" }),
    retry: (failureCount, error) => {
      // Don't retry on 401/403 errors
      if (error?.message?.includes('401') || error?.message?.includes('403')) {
        return false;
      }
      return failureCount < 2;
    },
    staleTime: 15 * 60 * 1000, // 15 minutes instead of 5
    gcTime: 30 * 60 * 1000, // 30 minutes cache
    refetchOnWindowFocus: false,
    refetchInterval: false,
    refetchOnMount: false, // Prevent unnecessary refetches
    refetchOnReconnect: 'always', // Only refetch when reconnecting
  });

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
    authError: error,
  };
}
