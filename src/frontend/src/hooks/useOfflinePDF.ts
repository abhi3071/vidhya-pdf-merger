import { useCallback, useEffect, useState } from "react";

export interface StoredPDF {
  id: string;
  name: string;
  size: number;
  lastOpened: number;
  data: ArrayBuffer;
}

export interface PDFMeta {
  id: string;
  name: string;
  size: number;
  lastOpened: number;
}

const DB_NAME = "easy-pdf-db";
const DB_VERSION = 1;
const STORE_NAME = "pdfs";

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (e) => {
      const db = (e.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: "id" });
        store.createIndex("lastOpened", "lastOpened", { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function savePDFtoDB(pdf: StoredPDF): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).put(pdf);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function getAllPDFMetaFromDB(): Promise<PDFMeta[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const req = tx.objectStore(STORE_NAME).getAll();
    req.onsuccess = () => {
      const items = (req.result as StoredPDF[]).map(
        ({ id, name, size, lastOpened }) => ({
          id,
          name,
          size,
          lastOpened,
        }),
      );
      resolve(items.sort((a, b) => b.lastOpened - a.lastOpened));
    };
    req.onerror = () => reject(req.error);
  });
}

async function getPDFFromDB(id: string): Promise<StoredPDF | null> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const req = tx.objectStore(STORE_NAME).get(id);
    req.onsuccess = () => resolve(req.result ?? null);
    req.onerror = () => reject(req.error);
  });
}

async function deletePDFFromDB(id: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export function useOfflinePDF() {
  const [recentPDFs, setRecentPDFs] = useState<PDFMeta[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const refreshList = useCallback(async () => {
    try {
      const list = await getAllPDFMetaFromDB();
      setRecentPDFs(list);
    } catch {
      setRecentPDFs([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshList();
  }, [refreshList]);

  const savePDF = useCallback(
    async (file: File): Promise<StoredPDF> => {
      const data = await file.arrayBuffer();
      const id = `${Date.now()}-${file.name}`;
      const pdf: StoredPDF = {
        id,
        name: file.name,
        size: file.size,
        lastOpened: Date.now(),
        data,
      };
      await savePDFtoDB(pdf);
      await refreshList();
      return pdf;
    },
    [refreshList],
  );

  const loadPDF = useCallback(
    async (id: string): Promise<StoredPDF | null> => {
      const pdf = await getPDFFromDB(id);
      if (pdf) {
        await savePDFtoDB({ ...pdf, lastOpened: Date.now() });
        await refreshList();
      }
      return pdf;
    },
    [refreshList],
  );

  const deletePDF = useCallback(
    async (id: string): Promise<void> => {
      await deletePDFFromDB(id);
      await refreshList();
    },
    [refreshList],
  );

  return { recentPDFs, isLoading, savePDF, loadPDF, deletePDF, refreshList };
}
