const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001/api";

export const getToken = () =>
  typeof window !== "undefined" ? localStorage.getItem("studymate_token") : null;

export async function apiFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };

  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${endpoint}`, { ...options, headers });

  if (res.status === 401 && typeof window !== "undefined") {
    localStorage.removeItem("studymate_token");
    localStorage.removeItem("studymate_user");
    window.location.href = "/login";
    throw new Error("Session expired. Please sign in again.");
  }

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "API request failed");
  return data;
}

export async function streamChat(
  message: string,
  materialId: number | null,
  onChunk: (text: string) => void
) {
  const token = getToken();
  const res = await fetch(`${API_URL}/chat/stream`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ message, material_id: materialId }),
  });

  if (res.status === 401 && typeof window !== "undefined") {
    localStorage.removeItem("studymate_token");
    localStorage.removeItem("studymate_user");
    window.location.href = "/login";
    return;
  }

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    onChunk(`⚠️ Request failed (${res.status}): ${errData.error || errData.msg || "Check backend"}`);
    return;
  }

  if (!res.body) throw new Error("No stream body");
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const events = buffer.split("\n\n");
    buffer = events.pop() || "";

    for (const line of events) {
      if (line.startsWith("data: ")) {
        const raw = line.slice(6);
        if (raw === "[DONE]") return;
        try {
          const parsed = JSON.parse(raw);
          if (parsed.text) onChunk(parsed.text);
        } catch {
          onChunk(raw);
        }
      }
    }
  }
}
