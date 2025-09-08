import { useQuery } from "@tanstack/react-query";
import { getQueryFn } from "@/lib/queryClient";

interface Recommendation {
  type: 'plan_upgrade' | 'feature_highlight';
  targetPlan: 'classic' | 'medium' | 'big';
  reason: string;
  message: string;
  priority: 'high' | 'medium' | 'low';
  action: string;
  savings: string;
}

export function useRecommendations() {
  const { data: recommendations = [], isLoading, error } = useQuery<Recommendation[]>({
    queryKey: ["/api/recommendations"],
    queryFn: getQueryFn({ on401: "returnNull" }),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 15 * 60 * 1000, // 15 minutes
    refetchOnWindowFocus: false,
    retry: (failureCount, error) => {
      // Don't retry on auth errors
      if (error?.message?.includes('401') || error?.message?.includes('403')) {
        return false;
      }
      return failureCount < 2;
    },
  });

  return {
    recommendations,
    isLoading,
    hasRecommendations: recommendations.length > 0,
    error,
  };
}