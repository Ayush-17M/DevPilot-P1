"use client";

import { RefreshCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useRefreshRepo, useRepos, useStartIndexing } from "@/hooks/use-repo";

import { RepoCard } from "./repo-card";

export function RepoDashboard() {
  const { data: repos = [], isLoading, isError } = useRepos();
  const refresh = useRefreshRepo();
  const startIndex = useStartIndexing();

  const handleRefresh = () => {
    void refresh.mutateAsync();
  };

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Repositories</h2>
          <p className="text-sm text-muted-foreground">Sync, review, and track repository indexing.</p>
        </div>
        <Button variant="outline" size="sm" onClick={handleRefresh} disabled={refresh.isPending}>
          <RefreshCcw className={`mr-2 h-4 w-4 ${refresh.isPending ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {isLoading ? (
        <Card>
          <CardHeader>
            <CardTitle>Loading repositories</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">Fetching your repos...</CardContent>
        </Card>
      ) : isError ? (
        <Card>
          <CardHeader>
            <CardTitle>Could not load repositories</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Check your backend and GitHub connection, then try refreshing.
          </CardContent>
        </Card>
      ) : repos.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>No repositories</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <p>No repositories were returned for this GitHub account. Check the app&apos;s repository access, then try refreshing.</p>
            <Button size="sm" onClick={() => startIndex.mutate("demo")} disabled>
              Start indexing
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {repos.map((repo) => (
            <RepoCard key={repo.id} repo={repo} />
          ))}
        </div>
      )}
    </div>
  );
}
