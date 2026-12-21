/**
 * Arquivos da Biblioteca guardados no próprio navegador (IndexedDB).
 *
 * Veio do app do grupo (V3, src/infrastructure/storage/fileStore.ts) e foi mantido igual
 * na lógica. O localStorage só aguenta textos pequenos; o IndexedDB aguenta arquivos.
 * Na Fase 4 os arquivos passam a ir para o servidor (MinIO) e este arquivo deixa de ser usado.
 *
 * Atenção: só funciona no navegador. Chame estas funções dentro de um clique ou de um
 * useEffect, nunca ao desenhar a tela no servidor.
 */
const DATABASE_NAME = "planner-arquivos";
const DATABASE_VERSION = 1;
const STORE_NAME = "arquivos";

export type StoredFile = { id: string; blob: Blob };

function openDatabase(): Promise<IDBDatabase> {
  if (!("indexedDB" in globalThis)) {
    return Promise.reject(new Error("Este navegador não guarda arquivos (sem IndexedDB)."));
  }
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error("Não foi possível abrir o armazenamento de arquivos."));
    request.onblocked = () =>
      reject(
        new Error("O armazenamento está em uso por outra aba. Feche as outras abas do Planner."),
      );
  });
}

async function withStore<T>(
  mode: IDBTransactionMode,
  operation: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const database = await openDatabase();
  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, mode);
      const request = operation(transaction.objectStore(STORE_NAME));
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error ?? new Error("Não foi possível ler o arquivo."));
      transaction.onabort = () =>
        reject(transaction.error ?? new Error("A operação com o arquivo foi cancelada."));
    });
  } finally {
    database.close();
  }
}

export async function saveBlob(id: string, blob: Blob): Promise<void> {
  await withStore<IDBValidKey>("readwrite", (store) =>
    store.put({ id, blob } satisfies StoredFile),
  );
}

export async function getBlob(id: string): Promise<Blob | undefined> {
  const record = await withStore<StoredFile | undefined>("readonly", (store) => store.get(id));
  return record?.blob;
}

export async function deleteBlob(id: string): Promise<void> {
  await withStore<undefined>("readwrite", (store) => store.delete(id));
}

export async function allBlobs(): Promise<StoredFile[]> {
  return withStore<StoredFile[]>("readonly", (store) => store.getAll());
}

export async function clearBlobs(): Promise<void> {
  await withStore<undefined>("readwrite", (store) => store.clear());
}

/** Faz o navegador baixar um conteúdo como arquivo (ex.: exportar anotações em .md). */
export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}

/** Tamanho escrito para a pessoa ler. Ex.: 1536 vira "1,5 KB". */
export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const format = (value: number) => value.toLocaleString("pt-BR", { maximumFractionDigits: 1 });
  if (bytes < 1024 * 1024) return `${format(bytes / 1024)} KB`;
  return `${format(bytes / 1024 / 1024)} MB`;
}
