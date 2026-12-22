export function isPushSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    "Notification" in window
  );
}

export function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export async function requestPushSubscription(): Promise<{
  ok: boolean;
  mode: "subscribed" | "local-ready" | "denied" | "unsupported";
  message: string;
}> {
  if (!isPushSupported()) {
    return {
      ok: false,
      mode: "unsupported",
      message: "Tu navegador todavía no soporta notificaciones Web Push.",
    };
  }

  const permission = await Notification.requestPermission();
  if (permission !== "granted") {
    return {
      ok: false,
      mode: "denied",
      message: "Permiso de notificaciones denegado. Podés activarlo en los ajustes del navegador.",
    };
  }

  const vapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  if (!vapidKey) {
    return {
      ok: true,
      mode: "local-ready",
      message:
        "Permiso concedido. Faltan las claves VAPID en .env.local para recibir avisos reales del servidor (Fase 4).",
    };
  }

  const reg = await navigator.serviceWorker.ready;
  const sub = await reg.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: urlBase64ToUint8Array(vapidKey) as BufferSource,
  });

  const res = await fetch("/api/push/subscribe", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(sub.toJSON()),
  });

  if (!res.ok) {
    return {
      ok: false,
      mode: "local-ready",
      message: "Se creó la suscripción en el navegador pero no pudo guardarse en el servidor.",
    };
  }

  return {
    ok: true,
    mode: "subscribed",
    message: "Alertas de turno diario y cierre de Penca activadas.",
  };
}
