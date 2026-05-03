import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  type UsePDFControlsReturn,
  ZOOM_PRESETS,
} from "@/hooks/usePDFControls";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Printer,
  Search,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { type KeyboardEvent, useRef } from "react";

interface ToolbarProps {
  fileName: string;
  controls: UsePDFControlsReturn;
  onClose: () => void;
}

export function Toolbar({ fileName, controls, onClose }: ToolbarProps) {
  const {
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
  } = controls;

  // Track whether Enter just fired so onBlur doesn't double-navigate
  const justNavigatedRef = useRef(false);

  const onSearchKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      execSearch(!e.shiftKey);
    }
    if (e.key === "Escape") clearSearch();
  };

  const onPageKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      // Read the raw input value directly from the DOM element to avoid
      // stale-closure issues with the currentPage state.
      const raw = Number.parseInt((e.target as HTMLInputElement).value, 10);
      const page = Number.isFinite(raw) && raw >= 1 ? raw : 1;
      setCurrentPage(page);
      goToPage(page);
      justNavigatedRef.current = true;
      // Blur the input so the keyboard dismisses on mobile
      (e.target as HTMLInputElement).blur();
    }
  };

  const onPageBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    // Prevent double navigation when Enter causes blur immediately after
    if (justNavigatedRef.current) {
      justNavigatedRef.current = false;
      return;
    }
    const raw = Number.parseInt(e.target.value, 10);
    const page = Number.isFinite(raw) && raw >= 1 ? raw : 1;
    setCurrentPage(page);
    goToPage(page);
  };

  return (
    <div className="shrink-0 border-b border-border bg-card shadow-sm">
      {/* Main toolbar row */}
      <div className="flex items-center gap-1 px-2 py-1.5 flex-wrap">
        {/* File name */}
        <span
          className="text-sm font-medium text-foreground truncate max-w-[130px] sm:max-w-[220px] mr-1 select-none"
          title={fileName}
        >
          {fileName}
        </span>

        <div className="flex-1" />

        {/* Zoom controls */}
        <div className="flex items-center gap-0.5 border border-border rounded-md overflow-hidden">
          <Button
            variant="ghost"
            size="icon"
            onClick={zoomOut}
            aria-label="Zoom out"
            className="h-8 w-8 rounded-none border-0"
            data-ocid="btn-zoom-out"
            disabled={zoom <= ZOOM_PRESETS[0]}
          >
            <ZoomOut className="w-4 h-4" />
          </Button>
          <Select
            value={String(zoom)}
            onValueChange={(v) => setZoomPreset(Number(v))}
          >
            <SelectTrigger
              className="h-8 w-[72px] rounded-none border-0 border-x border-border text-xs focus:ring-0"
              data-ocid="select-zoom"
              aria-label="Zoom level"
            >
              <SelectValue>{zoom}%</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {ZOOM_PRESETS.map((p) => (
                <SelectItem key={p} value={String(p)}>
                  {p}%
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            variant="ghost"
            size="icon"
            onClick={zoomIn}
            aria-label="Zoom in"
            className="h-8 w-8 rounded-none border-0"
            data-ocid="btn-zoom-in"
            disabled={zoom >= ZOOM_PRESETS[ZOOM_PRESETS.length - 1]}
          >
            <ZoomIn className="w-4 h-4" />
          </Button>
        </div>

        {/* Page navigation */}
        <div className="flex items-center gap-0.5 border border-border rounded-md overflow-hidden">
          <Button
            variant="ghost"
            size="icon"
            onClick={prevPage}
            aria-label="Previous page"
            className="h-8 w-8 rounded-none border-0"
            data-ocid="btn-prev-page"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Input
            type="number"
            min={1}
            value={currentPage}
            onChange={(e) =>
              setCurrentPage(Number.parseInt(e.target.value, 10) || 1)
            }
            onKeyDown={onPageKeyDown}
            onBlur={onPageBlur}
            className="h-8 w-12 text-center text-xs border-0 border-x border-border rounded-none focus-visible:ring-0 focus-visible:ring-offset-0 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            aria-label="Page number"
            data-ocid="input-page-number"
          />
          <Button
            variant="ghost"
            size="icon"
            onClick={nextPage}
            aria-label="Next page"
            className="h-8 w-8 rounded-none border-0"
            data-ocid="btn-next-page"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>

        {/* Action buttons */}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setSearchOpen(!searchOpen)}
          aria-label="Toggle search"
          aria-expanded={searchOpen}
          className={`h-8 w-8 ${searchOpen ? "bg-primary/10 text-primary" : ""}`}
          data-ocid="btn-search-toggle"
        >
          <Search className="w-4 h-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={handlePrint}
          aria-label="Print"
          className="h-8 w-8"
          data-ocid="btn-print"
        >
          <Printer className="w-4 h-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => handleSaveAs(fileName)}
          aria-label="Save As"
          className="h-8 w-8"
          data-ocid="btn-save-as"
        >
          <Download className="w-4 h-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={onClose}
          aria-label="Close viewer"
          className="h-8 w-8 text-muted-foreground hover:text-foreground"
          data-ocid="btn-close-viewer"
        >
          <X className="w-4 h-4" />
        </Button>
      </div>

      {/* Search bar (collapsible) */}
      {searchOpen && (
        <div className="flex items-center gap-2 px-3 py-2 bg-muted/30 border-t border-border">
          <Search className="w-4 h-4 text-muted-foreground shrink-0" />
          <Input
            type="search"
            placeholder="Search in PDF…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={onSearchKeyDown}
            className="h-8 text-sm flex-1 focus-visible:ring-primary"
            data-ocid="input-search"
            autoFocus
          />
          {searchCount > 0 && (
            <span className="text-xs text-muted-foreground whitespace-nowrap shrink-0">
              {searchIndex}/{searchCount}
            </span>
          )}
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => execSearch(false)}
              aria-label="Previous match"
              disabled={!searchQuery}
              data-ocid="btn-search-prev"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </Button>
            <Button
              type="button"
              size="sm"
              className="h-7 px-3 text-xs"
              onClick={() => execSearch(true)}
              disabled={!searchQuery}
              data-ocid="btn-search-next"
            >
              Find
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={clearSearch}
              aria-label="Clear search"
              data-ocid="btn-search-clear"
            >
              <X className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
