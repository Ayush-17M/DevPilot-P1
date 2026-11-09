"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { toast } from "@/components/ui/toast";
import { api, type Repository } from "@/lib/api";
import { queryKeys } from "@/lib/query-key";

const INDEXING_POLL_MS = 2000;

function hasIndexingRepos(repos: Repository[] | undefined) {
  return repos?.some((repo) => repo.indexStatus === "INDEXING") ?? false;
}

function updateRepoInListCache(queryClient: ReturnType<typeof useQueryClient>, repo: Repository) {
  queryClient.setQueryData<Repository[]>(queryKeys.repos.list(), (current) => {
    if (!current) return current;
    return current.map((item) => (item.id === repo.id ? repo : item));
  });
}

export function useRepos() {
  return useQuery({
    queryKey: queryKeys.repos.list(),
    queryFn: async () => {
      const repos = await api.listRepos(false);
      if (repos.length === 0) {
        return api.listRepos(true);
      }
      return repos;
    },
    staleTime: 30_000,
    refetchInterval: (query) =>
      hasIndexingRepos(query.state.data) ? INDEXING_POLL_MS : false,
  });
}

export function useRepository(repoId: string) {
  return useQuery({
    queryKey: queryKeys.repos.detail(repoId),
    queryFn: () => api.getRepo(repoId),
    enabled: Boolean(repoId),
    refetchInterval: (query) =>
      query.state.data?.indexStatus === "INDEXING" ? INDEXING_POLL_MS : false,
  });
}

export function useIndexStatus(repoId: string, enabled = false) {
  return useQuery({
    queryKey: queryKeys.repos.status(repoId),
    queryFn: () => api.indexStatus(repoId),
    enabled: Boolean(repoId) && enabled,
    refetchInterval: (query) =>
      query.state.data?.indexStatus === "INDEXING" ? 1500 : false,
  });
}

export function useStartIndexing() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (repoId: string) => api.startIndex(repoId),
    onSuccess: (repo) => {
      queryClient.setQueryData(queryKeys.repos.detail(repo.id), repo);
      updateRepoInListCache(queryClient, repo);
      void queryClient.invalidateQueries({
        queryKey: queryKeys.repos.status(repo.id),
      });
      toast.add({
        title: "Indexing starting",
        description: `Indexing ${repo.fullName}`,
        type: "loading",
      });
    },
    onError: (error: unknown) => {
      const message = error instanceof Error ? error.message : "Unknown error";
      toast.add({
        title: "Could not start indexing",
        description: message,
        type: "error",
      });
    },
  });
}

export function useRefreshRepo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => api.listRepos(true),
    onSuccess: (repos) => {
      queryClient.setQueryData(queryKeys.repos.list(), repos);
      toast.add({
        title: "Sync successful",
        description: `${repos.length} repositories loaded`,
        type: "success",
      });
    },
    onError: (error: unknown) => {
      const message = error instanceof Error ? error.message : "Could not sync";
      toast.add({
        title: "Sync failed",
        description: message,
        type: "error",
      });
    },
  });
}

export function getRepoProgress(repo: Pick<Repository, "fileTotle" | "filesProcessed" | "filesTotal">) {
  const total = repo.fileTotle ?? repo.filesTotal ?? 0;
  if (!total) return 0;
  return Math.min(100, Math.round((repo.filesProcessed / total) * 100));
}