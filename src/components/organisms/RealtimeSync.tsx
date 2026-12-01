"use client";

import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

export function RealtimeSync({
  userId,
  onChange,
}: {
  userId: string;
  onChange: () => void;
}) {
  useEffect(() => {
    if (!userId) return;

    const supabase = createClient();
    let timer: ReturnType<typeof setTimeout> | null = null;

    const schedule = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => onChange(), 600);
    };

    const channel = supabase
      .channel(`dashboard:${userId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "categories",
          filter: `user_id=eq.${userId}`,
        },
        schedule
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "links",
          filter: `user_id=eq.${userId}`,
        },
        schedule
      )
      .subscribe();

    return () => {
      if (timer) clearTimeout(timer);
      supabase.removeChannel(channel);
    };
  }, [userId, onChange]);

  return null;
}
