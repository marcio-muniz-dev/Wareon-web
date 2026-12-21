
"use client";

import { useEffect, useState } from "react";
import { Check, CircleX, LoaderCircle } from "lucide-react";
import { format } from "date-fns";
import api from "@/services/api";

type ApiStatus = "checking" | "online" | "offline";

export function SystemStatus() {
  const [status, setStatus] = useState<ApiStatus>("checking");
  const [lastChecked, setLastChecked] = useState<Date | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function checkApiStatus() {
      try {
        await api.get("/", {
          timeout: 5000,
        });

        if (!isMounted) {
          return;
        }

        setStatus("online");
        setLastChecked(new Date());
      } catch {
        if (!isMounted) {
          return;
        }

        setStatus("offline");
        setLastChecked(new Date());
      }
    }

    void checkApiStatus();

    const interval = window.setInterval(() => {
      void checkApiStatus();
    }, 30000);

    return () => {
      isMounted = false;
      window.clearInterval(interval);
    };
  }, []);

  const isOnline = status === "online";
  const isChecking = status === "checking";

  const StatusIcon = isChecking
    ? LoaderCircle
    : isOnline
      ? Check
      : CircleX;

  const containerStyle = isOnline
    ? "border-emerald-100 bg-gradient-to-r from-[#e0f8ef] to-[#c8f1e4]"
    : isChecking
      ? "border-blue-100 bg-gradient-to-r from-blue-50 to-blue-100"
      : "border-red-100 bg-gradient-to-r from-red-50 to-red-100";

  const iconStyle = isOnline
    ? "bg-[#079b68] shadow-emerald-600/20"
    : isChecking
      ? "bg-blue-600 shadow-blue-600/20"
      : "bg-red-600 shadow-red-600/20";

  const titleStyle = isOnline
    ? "text-[#087d58]"
    : isChecking
      ? "text-blue-800"
      : "text-red-800";

  const descriptionStyle = isOnline
    ? "text-[#426b65]"
    : isChecking
      ? "text-blue-700"
      : "text-red-700";

  const statusMessage = isOnline
    ? "Sistema Online"
    : isChecking
      ? "Verificando conexão com o sistema..."
      : "Sistema Indisponível";

  const lastCheckedMessage = lastChecked
    ? format(lastChecked, "dd/MM/yyyy 'às' HH:mm:ss")
    : "Aguardando primeira verificação";

  return (
    <section
      role="status"
      aria-live="polite"
      className={`flex min-h-[125px] items-center gap-4 rounded-2xl border p-4 shadow-sm sm:p-5 ${containerStyle}`}
    >
      <div
        className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-white shadow-lg ${iconStyle}`}
      >
        <StatusIcon
          size={34}
          strokeWidth={isOnline ? 4 : 3}
          className={isChecking ? "animate-spin" : ""}
          aria-hidden="true"
        />
      </div>

      <div className="min-w-0">
        <h2 className={`text-base font-bold sm:text-xl ${titleStyle}`}>
          {statusMessage}
        </h2>

        <p className={`mt-1 text-xs leading-relaxed sm:text-sm ${descriptionStyle}`}>
          Última verificação: {lastCheckedMessage}
        </p>

        {status === "offline" && (
          <p className="mt-1 text-xs leading-relaxed text-red-700">
            Não foi possível estabelecer conexão com a API. Verifique se o backend está ativo.
          </p>
        )}
      </div>
    </section>
  );
}
