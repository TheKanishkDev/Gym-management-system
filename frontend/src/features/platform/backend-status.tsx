"use client";

import { useCallback, useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { apiBaseUrl, checkApiHealth } from "@/lib/api/health";

type ConnectionState = "checking" | "connected" | "unavailable";

async function requestConnectionState(signal?: AbortSignal): Promise<ConnectionState> {
  try {
    const health = await checkApiHealth(signal);
    return health.status === "UP" ? "connected" : "unavailable";
  } catch {
    return "unavailable";
  }
}

export function BackendStatus() {
  const [state, setState] = useState<ConnectionState>("checking");
  const [checkedAt, setCheckedAt] = useState<string | null>(null);

  const checkConnection = useCallback(async () => {
    setState("checking");
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 5000);

    try {
      setState(await requestConnectionState(controller.signal));
    } finally {
      window.clearTimeout(timeout);
      setCheckedAt(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 5000);

    requestConnectionState(controller.signal).then((result) => {
      if (!controller.signal.aborted) {
        setState(result);
        setCheckedAt(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
      }
    });

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, []);

  const badge = state === "connected"
    ? { label: "Connected", tone: "success" as const }
    : state === "unavailable"
      ? { label: "Not connected", tone: "warning" as const }
      : { label: "Checking", tone: "neutral" as const };

  return (
    <section aria-labelledby="backend-status-title" className="rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted">System check</p>
          <h2 id="backend-status-title" className="mt-2 text-lg font-semibold tracking-tight text-foreground">
            Backend connection
          </h2>
          <p className="mt-1 text-sm text-muted">Checks the public health endpoint. No account or gym data is needed.</p>
        </div>
        <StatusBadge label={badge.label} tone={badge.tone} />
      </div>

      <div className="mt-5 flex flex-col gap-4 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted">Endpoint</p>
          <p className="mt-1 truncate font-mono text-xs text-foreground">{apiBaseUrl}/actuator/health</p>
          <p aria-live="polite" className="mt-1 text-xs text-muted">
            {checkedAt ? `Last checked at ${checkedAt}` : "Checking the backend…"}
          </p>
        </div>
        <Button type="button" variant="secondary" onClick={() => void checkConnection()} disabled={state === "checking"}>
          {state === "checking" ? "Checking…" : "Check connection"}
        </Button>
      </div>
    </section>
  );
}
