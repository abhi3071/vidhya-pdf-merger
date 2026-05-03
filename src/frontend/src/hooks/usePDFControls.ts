import { useCallback, useEffect, useRef, useState } from "react";

export const ZOOM_PRESETS = [50, 75, 100, 125, 150, 200] as const;
export type ZoomPreset = (typeof ZOOM_PRESETS)[number];

export interface UsePDFControlsReturn {
  /* blob URL */
  blobUrl: string | null;
  /* zoom */
  zoom: number;
  zoomIn: () => void;
  zoomOut: () => void;
  setZoomPreset: (level: number) => void;
  /* page */
  currentPage: number;
  setCurrentPage: (page: number) => void;
  goToPage: (page: number) => void;
  prevPage: () => void;
  nextPage: () => void;
  /* search */
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  searchCount: number;
  searchIndex: number;
  execSearch: (forward?: boolean) => void;
  clearSearch: () => void;
  /* actions */
  handlePrint: () => void;
  handleSaveAs: (fileName: string) => void;
  /* iframe ref */
  iframeRef: React.RefObject<HTMLIFrameElement | null>;
}

export function usePDFControls(pdfData: ArrayBuffer): UsePDFControlsReturn {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [zoom, setZoom] = useState<number>(100);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [searchCount, setSearchCount] = useState<number>(0);
  const [searchIndex, setSearchIndex] = useState<number>(0);

  /* Keep pdfData in a ref so navigateToPage always has the latest buffer
     without needing it as a useCallback dependency */
  const pdfDataRef = useRef<ArrayBuffer>(pdfData);
  pdfDataRef.current = pdfData;

  /* Keep a ref to blobUrl for print/save-as fallback */
  const blobUrlRef = useRef<string | null>(null);

  /* Create initial blob URL for the embed src on first load */
  useEffect(() => {
    const blob = new Blob([pdfData], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    setBlobUrl(url);
    blobUrlRef.current = url;
    return () => {
      URL.revokeObjectURL(url);
      blobUrlRef.current = null;
    };
  }, [pdfData]);

  /**
   * Navigate embed to a specific page.
   *
   * Blob URLs do NOT support query parameters — appending ?_t= to a blob URL
   * produces an invalid URL that the browser can't load. Instead, we create a
   * fresh blob URL on each navigation so the browser sees a genuinely new src,
   * causing it to honour the #page= fragment.  Each ephemeral URL is revoked
   * after 15 s — enough time for the PDF to fully load.
   */
  const navigateToPage = useCallback((page: number) => {
    if (!iframeRef.current) return;
    const blob = new Blob([pdfDataRef.current], { type: "application/pdf" });
    const ephemeralUrl = URL.createObjectURL(blob);
    iframeRef.current.src = `${ephemeralUrl}#toolbar=0&navpanes=0&page=${page}`;
    setTimeout(() => URL.revokeObjectURL(ephemeralUrl), 15000);
  }, []);

  const goToPage = useCallback(
    (page: number) => {
      const clampedPage = Math.max(1, page);
      setCurrentPage(clampedPage);
      navigateToPage(clampedPage);
    },
    [navigateToPage],
  );

  const prevPage = useCallback(() => {
    setCurrentPage((prev) => {
      const next = Math.max(1, prev - 1);
      navigateToPage(next);
      return next;
    });
  }, [navigateToPage]);

  const nextPage = useCallback(() => {
    setCurrentPage((prev) => {
      const next = prev + 1;
      navigateToPage(next);
      return next;
    });
  }, [navigateToPage]);

  /* Zoom helpers */
  const zoomIn = useCallback(() => {
    setZoom((z) => {
      const next = ZOOM_PRESETS.find((p) => p > z);
      return next ?? z;
    });
  }, []);

  const zoomOut = useCallback(() => {
    setZoom((z) => {
      const prev = [...ZOOM_PRESETS].reverse().find((p) => p < z);
      return prev ?? z;
    });
  }, []);

  const setZoomPreset = useCallback((level: number) => {
    setZoom(level);
  }, []);

  /* Search — uses browser find API inside iframe contentWindow */
  const execSearch = useCallback(
    (forward = true) => {
      if (!searchQuery.trim() || !iframeRef.current) return;
      try {
        const win = iframeRef.current.contentWindow as Window & {
          find?: (
            q: string,
            caseSensitive?: boolean,
            backward?: boolean,
            wrapAround?: boolean,
            wholeWord?: boolean,
            searchInFrames?: boolean,
          ) => boolean;
        };
        if (win?.find) {
          const found = win.find(
            searchQuery,
            false,
            !forward,
            true,
            false,
            true,
          );
          if (found) {
            setSearchIndex((i) => (forward ? i + 1 : Math.max(1, i - 1)));
            setSearchCount((c) => Math.max(c, searchIndex + 1));
          }
        }
      } catch {
        /* cross-origin access may fail — silently ignore */
      }
    },
    [searchQuery, searchIndex],
  );

  const clearSearch = useCallback(() => {
    setSearchQuery("");
    setSearchCount(0);
    setSearchIndex(0);
    setSearchOpen(false);
  }, []);

  /* Print */
  const handlePrint = useCallback(() => {
    if (!iframeRef.current) return;
    try {
      iframeRef.current.contentWindow?.print();
    } catch {
      const url = blobUrlRef.current;
      if (url) window.open(url, "_blank");
    }
  }, []);

  /* Save As */
  const handleSaveAs = useCallback((fileName: string) => {
    const url = blobUrlRef.current;
    if (!url) return;
    const baseName = fileName.replace(/\.pdf$/i, "");
    const newName = window.prompt("Save as:", baseName);
    if (!newName) return;
    const a = document.createElement("a");
    a.href = url;
    a.download = newName.endsWith(".pdf") ? newName : `${newName}.pdf`;
    a.click();
  }, []);

  return {
    blobUrl,
    zoom,
    zoomIn,
    zoomOut,
    setZoomPreset,
    currentPage,
    setCurrentPage,
    goToPage,
    prevPage,
    nextPage,
    searchQuery,
    setSearchQuery,
    searchOpen,
    setSearchOpen,
    searchCount,
    searchIndex,
    execSearch,
    clearSearch,
    handlePrint,
    handleSaveAs,
    iframeRef,
  };
}
