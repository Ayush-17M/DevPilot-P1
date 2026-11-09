import { FolderGit2, ExternalLink, Lock, GitBranch } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress, ProgressIndicator } from "@/components/ui/progress";
import { getRepoProgress } from "@/hooks/use-repo";
import type { Repository } from "@/lib/api";

import { LanguageBadge } from "./language-badge";
import { RepoStatus } from "./repo-status";

type RepoCardProps = {
  repo: Repository;
};

export function RepoCard({ repo }: RepoCardProps) {
  const progress = getRepoProgress(repo);

  return (
    <Card className="h-full border-border/70 bg-card/80">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
              <FolderGit2 className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <CardTitle className="truncate text-base font-semibold">{repo.fullName}</CardTitle>
              <p className="mt-1 text-xs text-muted-foreground">{repo.owner}</p>
            </div>
          </div>
          <RepoStatus status={repo.indexStatus} />
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {repo.language ? <LanguageBadge language={repo.language} /> : null}
          {repo.isPrivate ? (
            <Badge variant="outline" className="gap-1">
              <Lock className="h-3 w-3" /> Private
            </Badge>
          ) : (
            <Badge variant="secondary">Public</Badge>
          )}
          <Badge variant="outline" className="gap-1">
            <GitBranch className="h-3 w-3" /> {repo.defaultBranch || "main"}
          </Badge>
        </div>

        {repo.description ? <p className="line-clamp-3 text-sm text-muted-foreground">{repo.description}</p> : null}

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Index progress</span>
            <span>{progress}%</span>
          </div>
          <Progress value={progress} className="h-2">
            <ProgressIndicator style={{ width: `${progress}%` }} />
          </Progress>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="text-xs text-muted-foreground">
            {repo.filesProcessed ?? 0}/{repo.fileTotle ?? 0} files
          </div>
          {repo.htmlUrl ? (
            <a href={repo.htmlUrl} target="_blank" rel="noreferrer">
              <Button variant="outline" size="sm" className="inline-flex items-center gap-2">
                View
                <ExternalLink className="h-3.5 w-3.5" />
              </Button>
            </a>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
