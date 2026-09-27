"use client";
import { useCurrentUser } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { UserRound } from "lucide-react";

const DashboardPage = () => {
  const { data: user, isLoading } = useCurrentUser();
  
  return (
    <div className="flex min-h-svh items-start justify-end p-6">
      <Button variant="outline" disabled={isLoading}>
        {user?.avatarUrl ? (
          <span
            aria-hidden="true"
            className="size-5 rounded-full bg-cover bg-center"
            style={{ backgroundImage: `url(${user.avatarUrl})` }}
          />
        ) : (
          <UserRound aria-hidden="true" />
        )}
        <span>
          {isLoading
            ? "Loading..."
            : user
              ? `${user.displayName} · @${user.githubUsername}`
              : "User"}
        </span>
        {user && (
          <span className="sr-only">
            GitHub ID {user.githubId}, user ID {user.id}
          </span>
        )}
      </Button>
    </div>
  )
}

export default DashboardPage;