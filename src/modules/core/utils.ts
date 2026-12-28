export const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export const makeId = () =>
  crypto.randomUUID?.() ?? Math.random().toString(36).slice(2, 11);

export const fmtDate = (s: string) =>
  s
    ? new Date(`${s}T12:00:00`).toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "Sem data";

export function parseFileSize(value: unknown): number {
  if (typeof value !== "string") {
    return 0;
  }
  const n = Number.parseFloat(value.replace(",", "."));
  if (!Number.isFinite(n)) {
    return 0;
  }
  return value.toUpperCase().includes("MB")
    ? n * 1024 * 1024
    : value.toUpperCase().includes("KB")
      ? n * 1024
      : n;
}

export function formatBytes(n: number) {
  if (!n) {
    return "Link externo";
  }
  if (n < 1024) {
    return `${n} B`;
  }
  if (n < 1024 * 1024) {
    return `${(n / 1024).toFixed(1)} KB`;
  }
  return `${(n / 1024 / 1024).toFixed(2)} MB`;
}

export function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

export function blobToData(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => {
      const [, data = ""] = String(r.result).split(",");
      resolve(data);
    };
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
}

export function dataToBlob(data: string, type: string) {
  const raw = atob(data);
  const arr = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) {
    arr[i] = raw.charCodeAt(i);
  }
  return new Blob([arr], { type });
}
