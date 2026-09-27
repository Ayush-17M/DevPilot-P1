"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useRouter } from "next/navigation";

import { api } from "@/lib/api"
import { queryKeys } from "@/lib/query-key";

export const AUTH_COOKIE = "devpilot_auth";

export function setAuthCookies(authed: boolean) {
  if(authed) {
    document.cookie = `${AUTH_COOKIE}=1; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;
  } else{
    document.cookie = `${AUTH_COOKIE}=1; path=/; max-age=0; SameSite=Lax`;
  }
}

export function useCurrentUser() {
  return useQuery({
    queryKey: queryKeys.auth.me(),
    queryFn: async() => {
      try{
        const user = await api.me();
        setAuthCookies(true);
        return user;
      } catch (error) {
        setAuthCookies (false);
        throw error;
       }
    }
  })
}

export function useLogout() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: async() => {
      await api.logout();
    },
    onSuccess: () => {
      setAuthCookies(false);
      queryClient.invalidateQueries({queryKey: queryKeys.auth.all});
      router.replace("/login");
    }
  })
}