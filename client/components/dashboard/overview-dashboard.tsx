"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useRepos } from "@/hooks/use-repo";

import { RepoCard } from "./repo-card";

export function OverviewDashboard() {
  const { data: repos = [], isLoading, isError } = useRepos();

  const readyCount = repos.filter((repo) => repo.indexStatus === "READY").length;
  const indexingCount = repos.filter((repo) => repo.indexStatus === "INDEXING").length;

  if (isLoading) {
    return <div className="p-6 text-sm text-muted-foreground">Loading repositories...</div>;
  }

  if (isError) {
    return <div className="p-6 text-sm text-destructive">Could not load repository overview.</div>;
  }

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Total repos</CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-semibold">{repos.length}</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Indexed</CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-semibold">{readyCount}</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Indexing</CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-semibold">{indexingCount}</CardContent>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        {repos.map((repo) => (
          <RepoCard key={repo.id} repo={repo} />
        ))}
      </div>
    </div>
  );
}
