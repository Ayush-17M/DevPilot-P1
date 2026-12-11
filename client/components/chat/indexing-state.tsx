"use client";

import { AlertCircle, Loader2, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Progress } from "@/components/ui/progress";
import { getRepoProgress, useStartIndexing } from "@/hooks/use-repo";
import type { IndexStatusResponse, Repository } from "@/lib/api";

export function IndexingState({
  repo,
  status,
}: {
  repo: Repository;
  status?: IndexStatusResponse;
}) {
  const indexMutation = useStartIndexing();

  const filesProcessed = status?.filesProcessed ?? repo.filesProcessed;
  const filesTotal = status?.filesTotal ?? repo.fileTotle ?? repo.filesTotal ?? 0;
  const chunkCount = status?.chunkCount ?? repo.chunkCount;
  const progress = getRepoProgress({
    filesProcessed,
    fileTotle: filesTotal,
    filesTotal,
  });
  const indexStatus = status?.indexStatus ?? repo.indexStatus;
  const errorMessage = status?.errorMessage ?? repo.errorMessage;

  const retryIndexing = () => {
    indexMutation.mutate(repo.id);
  };

  if (indexStatus === "FAILED") {
    return (
      <Empty className="h-full border-0">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <AlertCircle className="text-destructive" />
          </EmptyMedia>
          <EmptyTitle>Indexing failed</EmptyTitle>
          {errorMessage ? (
            <EmptyDescription>{errorMessage}</EmptyDescription>
          ) : null}
        </EmptyHeader>
        <Button variant="outline" onClick={retryIndexing} disabled={indexMutation.isPending}>
          {indexMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RotateCcw className="mr-2 h-4 w-4" />}
          Retry indexing
        </Button>
      </Empty>
    );
  }

  if (indexStatus === "PENDING" || indexStatus === "INDEXING") {
    return (
      <Empty className="h-full border-0">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Loader2 className="animate-spin text-primary" />
          </EmptyMedia>
          <EmptyTitle>
            {indexStatus === "INDEXING"
              ? filesTotal > 0 ? "Indexing repository" : "Preparing repository files"
              : "Repository queued for indexing"}
          </EmptyTitle>
          <EmptyDescription>
            {filesTotal > 0 ? `${filesProcessed} / ${filesTotal} files processed` : "Waiting for the repository file list"}
            {chunkCount > 0 ? ` • ${chunkCount} chunks ready` : ""}
          </EmptyDescription>
        </EmptyHeader>

        <Progress value={progress} aria-label="Repository indexing progress" className="w-full max-w-sm" />

        <Button
          variant="outline"
          onClick={retryIndexing}
          disabled={indexMutation.isPending || indexStatus === "INDEXING"}
        >
          {indexMutation.isPending
            ? "Starting..."
            : indexStatus === "INDEXING"
              ? "Indexing..."
              : "Index now"}
        </Button>
      </Empty>
    );
  }

  return (
    <Empty className="h-full border-0">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Loader2 className="text-primary" />
        </EmptyMedia>
        <EmptyTitle>Repository ready</EmptyTitle>
        <EmptyDescription>
          {chunkCount} chunks indexed • {filesTotal} files scanned
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}