/**
 * Armazenamento binário local da V3.
 *
 * Mantém exatamente o banco e o object store já utilizados pela V3 para não
 * perder os arquivos existentes no navegador. Esta camada é independente da UI.
 */
const DATABASE_NAME = "personal-life-planner-files";
const DATABASE_VERSION = 1;
const STORE_NAME = "files";

interface StoredFile {
  id: string;
  blob: Blob;
}

function openDatabase(): Promise<IDBDatabase> {
  if (!("indexedDB" in globalThis)) {
    return Promise.reject(new Error("Este navegador não oferece IndexedDB."));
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
      reject(
        request.error ??
          new Error("Falha ao abrir o armazenamento de arquivos."),
      );
    request.onblocked = () =>
      reject(
        new Error(
          "O armazenamento está bloqueado por outra aba. Feche outras abas do Planner e tente novamente.",
        ),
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
      request.onerror = () =>
        reject(request.error ?? new Error("Falha ao acessar arquivo local."));
      transaction.onabort = () =>
        reject(
          transaction.error ?? new Error("Operação de arquivo cancelada."),
        );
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
  const record = await withStore<StoredFile | undefined>(
    "readonly",
    (store) => store.get(id) as IDBRequest<StoredFile | undefined>,
  );
  return record?.blob;
}
export async function deleteBlob(id: string): Promise<void> {
  await withStore<undefined>("readwrite", (store) => store.delete(id));
}
export async function allBlobs(): Promise<StoredFile[]> {
  return withStore<StoredFile[]>(
    "readonly",
    (store) => store.getAll() as IDBRequest<StoredFile[]>,
  );
}
