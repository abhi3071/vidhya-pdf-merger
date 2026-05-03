import { Toolbar } from "@/components/Toolbar";
import { Skeleton } from "@/components/ui/skeleton";
import { usePDFControls } from "@/hooks/usePDFControls";
import { useEffect, useRef, useState } from "react";

interface PDFViewerProps {
  pdfData: ArrayBuffer;
  fileName: string;
  onClose: () => void;
}

/**
 * Detect Android Chrome — on that browser, <iframe src="blob:..."> shows a
 * native "Open" overlay instead of rendering inline.  We swap to <embed> which
 * renders PDFs inline without any interstitial on Android Chrome.
 */
function isAndroidChrome(): boolean {
  if (typeof navigator === "undefined") return false;
  return (
    /Android/i.test(navigator.userAgent) && /Chrome/i.test(navigator.userAgent)
  );
}

export function PDFViewer({ pdfData, fileName, onClose }: PDFViewerProps) {
  const controls = usePDFControls(pdfData);
  const { blobUrl, zoom, iframeRef } = controls;

  // Separate embed src state so we can update it for page navigation on Android
  const [embedSrc, setEmbedSrc] = useState<string | null>(null);
  const useEmbed = isAndroidChrome();

  // Track latest pdfData for embed page navigation
  const pdfDataRef = useRef<ArrayBuffer>(pdfData);
  pdfDataRef.current = pdfData;

  // When blobUrl is ready, set the embed src immediately (no tap required)
  useEffect(() => {
    if (useEmbed && blobUrl) {
      setEmbedSrc(`${blobUrl}#toolbar=0&navpanes=0&zoom=${zoom}`);
    }
  }, [blobUrl, useEmbed, zoom]);

  // For desktop: iframe src with zoom param
  const iframeSrc = blobUrl
    ? `${blobUrl}#toolbar=0&navpanes=0&zoom=${zoom}`
    : undefined;

  return (
    // flex-1 + flex flex-col: fill all remaining height in the flex-column parent <main>
    <div
      className="flex-1 flex flex-col min-h-0 overflow-hidden"
      data-ocid="pdf-viewer"
    >
      <Toolbar fileName={fileName} controls={controls} onClose={onClose} />

      {/* PDF canvas area — flex-1 + min-h-0 lets it fill remaining space without overflow */}
      <div
        className="flex-1 min-h-0 bg-muted/30 relative"
        data-ocid="pdf-viewer-area"
      >
        {!blobUrl ? (
          <div className="flex flex-col gap-4 p-8 w-full max-w-2xl mx-auto mt-4">
            <Skeleton className="h-8 w-2/3 rounded" />
            <Skeleton className="h-4 w-full rounded" />
            <Skeleton className="h-4 w-full rounded" />
            <Skeleton className="h-4 w-5/6 rounded" />
            <Skeleton className="h-4 w-full rounded" />
            <Skeleton className="h-4 w-3/4 rounded" />
          </div>
        ) : useEmbed ? (
          <>
            {/* Android Chrome: <embed> renders PDFs inline without the "Open" overlay */}
            {embedSrc && (
              <embed
                src={embedSrc}
                type="application/pdf"
                className="w-full h-full border-0 block"
                data-ocid="pdf-embed"
              />
            )}
            {/*
              Hidden iframe kept for search/print functionality that requires
              contentWindow access. It won't render visibly on Android.
            */}
            <iframe
              ref={iframeRef}
              src={iframeSrc}
              title={fileName}
              className="absolute inset-0 w-0 h-0 opacity-0 pointer-events-none"
              aria-hidden="true"
              tabIndex={-1}
            />
          </>
        ) : (
          <iframe
            ref={iframeRef}
            src={iframeSrc}
            title={fileName}
            className="w-full h-full border-0 block"
            data-ocid="pdf-iframe"
          />
        )}
      </div>
    </div>
  );
}
