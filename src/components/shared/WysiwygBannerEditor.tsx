import { useEffect, useRef, useState } from "react";
import { Check, Crop, ImagePlus, Loader2, Move, RotateCcw, Type, Upload, X, ZoomIn } from "lucide-react";
import { resolveMediaUrl, uploadCompressedMedia } from "@/lib/api";
import type {
  BannerFontFamily,
  BannerTextAlign,
  BannerVignetteMode,
} from "@/lib/api-cosmetics-admin";

export interface BannerFontOption {
  value: BannerFontFamily;
  label: string;
  cssFamily: string;
  sample: string;
}

export const BANNER_FONT_OPTIONS: readonly BannerFontOption[] = [
  {
    value: "inter",
    label: "Inter (Clean Sans)",
    cssFamily: '"Inter", -apple-system, BlinkMacSystemFont, sans-serif',
    sample: "Clean editorial sans",
  },
  {
    value: "space_grotesk",
    label: "Space Grotesk (Tech)",
    cssFamily: '"Space Grotesk", "Inter", sans-serif',
    sample: "Sharp motorsport tech",
  },
  {
    value: "montserrat",
    label: "Montserrat (Bold Display)",
    cssFamily: '"Montserrat", "Inter", sans-serif',
    sample: "High-impact headline",
  },
  {
    value: "jetbrains_mono",
    label: "JetBrains Mono (Telemetry)",
    cssFamily: '"JetBrains Mono", ui-monospace, monospace',
    sample: "HUD telemetry look",
  },
  {
    value: "playfair",
    label: "Playfair Display (Editorial)",
    cssFamily: '"Playfair Display", Georgia, serif',
    sample: "Premium heritage serif",
  },
];

export function getBannerFontCss(fontFamily?: string | null): string {
  const key = (fontFamily ?? "inter").trim().toLowerCase();
  const match = BANNER_FONT_OPTIONS.find((opt) => opt.value === key);
  return match?.cssFamily ?? '"Inter", -apple-system, BlinkMacSystemFont, sans-serif';
}

type AspectPreset = {
  id: "16:9" | "4:3" | "1:1";
  label: string;
  ratio: number;
};

const ASPECT_PRESETS: readonly AspectPreset[] = [
  { id: "16:9", label: "16:9 Wide", ratio: 16 / 9 },
  { id: "4:3", label: "4:3 Card", ratio: 4 / 3 },
  { id: "1:1", label: "1:1 Square", ratio: 1 },
];

export interface WysiwygBannerEditorProps {
  title: string;
  onTitleChange: (next: string) => void;
  subtitle: string;
  onSubtitleChange: (next: string) => void;
  fontFamily: BannerFontFamily;
  onFontFamilyChange: (next: BannerFontFamily) => void;
  imageUrl: string;
  onImageUrlChange: (next: string) => void;
  titleSubtitleGap?: number;
  onTitleSubtitleGapChange?: (next: number) => void;
  textAlign?: BannerTextAlign;
  onTextAlignChange?: (next: BannerTextAlign) => void;
  vignetteMode?: BannerVignetteMode;
  onVignetteModeChange?: (next: BannerVignetteMode) => void;
  vignetteIntensity?: number;
  onVignetteIntensityChange?: (next: number) => void;
  showRevvLogo?: boolean;
  onShowRevvLogoChange?: (next: boolean) => void;
  actionUrl?: string;
  modeBadge?: string;
  variant?: "top_banner" | "partner_card";
  defaultAspect?: "16:9" | "4:3" | "1:1";
  titlePlaceholder?: string;
  subtitlePlaceholder?: string;
}

export function WysiwygBannerEditor({
  title,
  onTitleChange,
  subtitle,
  onSubtitleChange,
  fontFamily,
  onFontFamilyChange,
  imageUrl,
  onImageUrlChange,
  titleSubtitleGap = 4,
  onTitleSubtitleGapChange,
  textAlign = "left",
  onTextAlignChange,
  vignetteMode = "dark",
  onVignetteModeChange,
  vignetteIntensity = 0.72,
  onVignetteIntensityChange,
  showRevvLogo = false,
  onShowRevvLogoChange,
  actionUrl,
  modeBadge,
  variant = "top_banner",
  defaultAspect = "16:9",
  titlePlaceholder = "e.g. Track Day Coaching Pass",
  subtitlePlaceholder = "e.g. Valid anytime until Dec 31 • Mandalika & Sentul",
}: WysiwygBannerEditorProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cropStageRef = useRef<HTMLDivElement | null>(null);

  const [rawObjectUrl, setRawObjectUrl] = useState<string | null>(null);
  const [naturalSize, setNaturalSize] = useState<{ w: number; h: number } | null>(null);
  const [aspectId, setAspectId] = useState<"16:9" | "4:3" | "1:1">(defaultAspect);
  const [zoom, setZoom] = useState(1);
  const [panX, setPanX] = useState(0); // -1 to 1 normalized pan offset
  const [panY, setPanY] = useState(0);
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);

  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const id = "revv-banner-preview-fonts";
    if (!document.getElementById(id)) {
      const link = document.createElement("link");
      link.id = id;
      link.rel = "stylesheet";
      link.href =
        "https://fonts.googleapis.com/css2?family=Montserrat:wght@600;700;800&family=Playfair+Display:wght@600;700;800&family=Space+Grotesk:wght@500;700&display=swap";
      document.head.appendChild(link);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (rawObjectUrl) URL.revokeObjectURL(rawObjectUrl);
    };
  }, [rawObjectUrl]);

  const activePreset: AspectPreset =
    ASPECT_PRESETS.find((p) => p.id === aspectId) ?? { id: "16:9", label: "16:9 Wide", ratio: 16 / 9 };
  const resolvedPreviewUrl = imageUrl ? (resolveMediaUrl(imageUrl) ?? imageUrl) : null;
  const activeFontCss = getBannerFontCss(fontFamily);
  const clampedIntensity = Math.max(0, Math.min(1, vignetteIntensity));
  const vignetteRgb = vignetteMode === "light" ? "255,255,255" : "0,0,0";
  const vignetteGradient =
    vignetteMode === "none" || clampedIntensity <= 0.01
      ? "none"
      : `linear-gradient(to bottom, rgba(${vignetteRgb},${clampedIntensity.toFixed(2)}) 0%, rgba(${vignetteRgb},${(clampedIntensity * 0.42).toFixed(2)}) 44%, rgba(${vignetteRgb},${(clampedIntensity * 0.06).toFixed(2)}) 74%, rgba(${vignetteRgb},${(clampedIntensity * 0.48).toFixed(2)}) 100%)`;
  const isLightOverlay = vignetteMode === "light" && clampedIntensity >= 0.35;
  const titleColorClass = isLightOverlay ? "text-zinc-950" : "text-white";
  const subtitleColorClass = isLightOverlay ? "text-zinc-800/90" : "text-white/85";
  const alignClass =
    textAlign === "center" ? "text-center" : textAlign === "right" ? "text-right" : "text-left";
  const hasStylingControls =
    Boolean(onTitleSubtitleGapChange) ||
    Boolean(onTextAlignChange) ||
    Boolean(onVignetteModeChange) ||
    Boolean(onShowRevvLogoChange);

  const handleSelectFile = (file?: File | null) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setUploadError("Please select a valid PNG, JPG, or WebP image file.");
      return;
    }
    setUploadError(null);
    if (rawObjectUrl) URL.revokeObjectURL(rawObjectUrl);
    const nextUrl = URL.createObjectURL(file);
    const probe = new Image();
    probe.onload = () => {
      setNaturalSize({ w: probe.naturalWidth || 1280, h: probe.naturalHeight || 720 });
      setRawObjectUrl(nextUrl);
      setZoom(1);
      setPanX(0);
      setPanY(0);
    };
    probe.onerror = () => {
      URL.revokeObjectURL(nextUrl);
      setUploadError("Unable to decode image file.");
    };
    probe.src = nextUrl;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!rawObjectUrl) return;
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartRef.current = { x: e.clientX, y: e.clientY, panX, panY };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || !dragStartRef.current || !cropStageRef.current) return;
    const rect = cropStageRef.current.getBoundingClientRect();
    const dx = (e.clientX - dragStartRef.current.x) / Math.max(rect.width * 0.5, 1);
    const dy = (e.clientY - dragStartRef.current.y) / Math.max(rect.height * 0.5, 1);
    setPanX(Math.max(-1, Math.min(1, dragStartRef.current.panX + dx)));
    setPanY(Math.max(-1, Math.min(1, dragStartRef.current.panY + dy)));
  };

  const handlePointerUp = () => {
    setDragging(false);
    dragStartRef.current = null;
  };

  const handleCropAndUpload = async () => {
    if (!rawObjectUrl || !naturalSize) return;
    setUploading(true);
    setUploadError(null);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error("Failed to load image for cropping"));
        el.src = rawObjectUrl;
      });

      const targetW = 1280;
      const targetH = Math.round(targetW / activePreset.ratio);
      const canvas = document.createElement("canvas");
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas context unavailable");

      // Compute cover crop rectangle matching object-cover + zoom + panX/panY
      const imgRatio = img.naturalWidth / Math.max(img.naturalHeight, 1);
      const boxRatio = targetW / targetH;
      let baseSrcW = img.naturalWidth;
      let baseSrcH = img.naturalHeight;
      if (imgRatio > boxRatio) {
        baseSrcW = img.naturalHeight * boxRatio;
      } else {
        baseSrcH = img.naturalWidth / boxRatio;
      }

      const cropW = baseSrcW / zoom;
      const cropH = baseSrcH / zoom;
      const maxOffsetX = Math.max(0, (img.naturalWidth - cropW) / 2);
      const maxOffsetY = Math.max(0, (img.naturalHeight - cropH) / 2);
      const sx = (img.naturalWidth - cropW) / 2 - panX * maxOffsetX;
      const sy = (img.naturalHeight - cropH) / 2 - panY * maxOffsetY;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, sx, sy, cropW, cropH, 0, 0, targetW, targetH);

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error("Failed to encode cropped banner"))),
          "image/webp",
          0.86,
        );
      });

      const croppedFile = new File([blob], "banner.webp", { type: "image/webp" });
      const uploaded = await uploadCompressedMedia(croppedFile);
      onImageUrlChange(uploaded.url);
      URL.revokeObjectURL(rawObjectUrl);
      setRawObjectUrl(null);
      setNaturalSize(null);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Failed to upload cropped banner.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-3.5">
      {/* Title & Subtitle Inputs */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block font-mono text-[11px] font-semibold uppercase text-muted-foreground">
            Banner Title
          </label>
          <input
            required
            maxLength={120}
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder={titlePlaceholder}
            className="w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block font-mono text-[11px] font-semibold uppercase text-muted-foreground">
            Subtitle (Optional)
          </label>
          <input
            maxLength={180}
            value={subtitle}
            onChange={(e) => onSubtitleChange(e.target.value)}
            placeholder={subtitlePlaceholder}
            className="w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
          />
        </div>
      </div>

      {/* Font Family Selector */}
      <div>
        <label className="mb-1.5 flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase text-muted-foreground">
          <Type className="size-3.5 text-primary" />
          Overlay Typography (Synced to Mobile 1:1)
        </label>
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
          {BANNER_FONT_OPTIONS.map((opt) => {
            const active = fontFamily === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onFontFamilyChange(opt.value)}
                className={`rounded-lg border px-2.5 py-2 text-left transition ${
                  active
                    ? "border-primary bg-primary/12 text-foreground"
                    : "border-border bg-secondary/30 text-muted-foreground hover:bg-secondary/60"
                }`}
              >
                <div
                  className="truncate text-xs font-bold text-foreground"
                  style={{ fontFamily: opt.cssFamily }}
                >
                  {opt.label.split(" (")[0]}
                </div>
                <div className="truncate text-[10px] text-muted-foreground">{opt.sample}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Layout & Vignette Controls (when enabled) */}
      {hasStylingControls && (
        <div className="grid gap-3 rounded-xl border border-border/80 bg-secondary/20 p-3 sm:grid-cols-2 lg:grid-cols-4">
          {onTextAlignChange && (
            <div>
              <label className="mb-1 block font-mono text-[10px] font-semibold uppercase text-muted-foreground">
                Text Alignment
              </label>
              <div className="grid grid-cols-3 gap-1">
                {(["left", "center", "right"] as const).map((al) => (
                  <button
                    key={al}
                    type="button"
                    onClick={() => onTextAlignChange(al)}
                    className={`rounded-md py-1 text-[11px] font-bold capitalize transition ${
                      textAlign === al
                        ? "bg-primary text-primary-foreground"
                        : "border border-border bg-card text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {al}
                  </button>
                ))}
              </div>
            </div>
          )}

          {onTitleSubtitleGapChange && (
            <div>
              <div className="mb-1 flex items-center justify-between font-mono text-[10px] font-semibold uppercase text-muted-foreground">
                <span>Title–Subtitle Gap</span>
                <span>{titleSubtitleGap}px</span>
              </div>
              <input
                type="range"
                min={0}
                max={24}
                step={1}
                value={titleSubtitleGap}
                onChange={(e) => onTitleSubtitleGapChange(Number(e.target.value))}
                className="mt-1.5 w-full accent-primary"
              />
            </div>
          )}

          {onVignetteModeChange && (
            <div>
              <label className="mb-1 block font-mono text-[10px] font-semibold uppercase text-muted-foreground">
                Vignette Scrim
              </label>
              <div className="grid grid-cols-3 gap-1">
                {(["dark", "light", "none"] as const).map((vm) => (
                  <button
                    key={vm}
                    type="button"
                    onClick={() => onVignetteModeChange(vm)}
                    className={`rounded-md py-1 text-[11px] font-bold capitalize transition ${
                      vignetteMode === vm
                        ? "bg-primary text-primary-foreground"
                        : "border border-border bg-card text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {vm}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-col justify-between gap-2">
            {onVignetteIntensityChange && vignetteMode !== "none" && (
              <div>
                <div className="mb-1 flex items-center justify-between font-mono text-[10px] font-semibold uppercase text-muted-foreground">
                  <span>Intensity</span>
                  <span>{Math.round(clampedIntensity * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={clampedIntensity}
                  onChange={(e) => onVignetteIntensityChange(Number(e.target.value))}
                  className="w-full accent-primary"
                />
              </div>
            )}
            {onShowRevvLogoChange && (
              <label className="flex cursor-pointer items-center gap-2 text-[11px] font-semibold text-foreground">
                <input
                  type="checkbox"
                  checked={showRevvLogo}
                  onChange={(e) => onShowRevvLogoChange(e.target.checked)}
                  className="rounded border-border accent-primary"
                />
                Show REVV. Logo
              </label>
            )}
          </div>
        </div>
      )}

      {/* Upload & Interactive Cropper */}
      <div className="rounded-xl border border-border/80 bg-secondary/20 p-3.5">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase text-muted-foreground">
            <Crop className="size-3.5 text-primary" />
            Banner Artwork Upload &amp; Cropper
          </div>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1 text-[11px] font-semibold text-foreground hover:bg-secondary"
          >
            <Upload className="size-3.5 text-primary" />
            {imageUrl ? "Change Image" : "Upload Image"}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={(e) => {
              handleSelectFile(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </div>

        {uploadError && (
          <div className="mb-2 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-[11px] text-destructive">
            {uploadError}
          </div>
        )}

        {/* Active Interactive Cropper */}
        {rawObjectUrl ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {ASPECT_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setAspectId(preset.id);
                      setPanX(0);
                      setPanY(0);
                    }}
                    className={`rounded-md px-2 py-1 text-[10px] font-bold transition ${
                      aspectId === preset.id
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
              <span className="inline-flex items-center gap-1 text-[10px] text-muted-foreground">
                <Move className="size-3" /> Drag image to frame
              </span>
            </div>

            <div
              ref={cropStageRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              style={{ aspectRatio: String(activePreset.ratio) }}
              className="relative mx-auto w-full max-w-[400px] cursor-grab select-none overflow-hidden rounded-2xl border-2 border-primary/60 bg-black active:cursor-grabbing"
            >
              <img
                src={rawObjectUrl}
                alt="Crop preview"
                draggable={false}
                className="h-full w-full object-cover"
                style={{
                  transform: `scale(${zoom}) translate(${panX * 24}%, ${panY * 24}%)`,
                  transformOrigin: "center center",
                }}
              />
              {/* Live top-left text guide inside cropper so admin frames around text */}
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "linear-gradient(to bottom, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.28) 42%, rgba(0,0,0,0) 76%)",
                }}
              />
              <div className="pointer-events-none absolute left-4 right-14 top-4 text-left">
                <p
                  className="line-clamp-2 text-[14px] font-bold leading-snug tracking-tight text-white drop-shadow-[0_1px_6px_rgba(0,0,0,0.75)]"
                  style={{ fontFamily: activeFontCss }}
                >
                  {title.trim() || "Banner Title Preview"}
                </p>
                {subtitle.trim().length > 0 && (
                  <p
                    className="mt-0.5 line-clamp-2 text-[11px] font-medium leading-snug text-white/85 drop-shadow-[0_1px_4px_rgba(0,0,0,0.75)]"
                    style={{ fontFamily: activeFontCss }}
                  >
                    {subtitle}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex flex-1 items-center gap-2">
                <ZoomIn className="size-3.5 shrink-0 text-muted-foreground" />
                <input
                  type="range"
                  min={1}
                  max={3}
                  step={0.05}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="w-full accent-primary"
                />
                <span className="w-10 text-right font-mono text-[10px] text-muted-foreground">
                  {zoom.toFixed(1)}x
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setZoom(1);
                    setPanX(0);
                    setPanY(0);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-border px-2 py-1 text-[11px] font-semibold hover:bg-secondary"
                >
                  <RotateCcw className="size-3" /> Reset
                </button>
                <button
                  type="button"
                  onClick={() => {
                    URL.revokeObjectURL(rawObjectUrl);
                    setRawObjectUrl(null);
                  }}
                  className="rounded-lg border border-border px-2 py-1 text-[11px] font-semibold text-muted-foreground hover:bg-secondary"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => void handleCropAndUpload()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1 text-[11px] font-bold text-primary-foreground hover:bg-primary/90 disabled:opacity-55"
                >
                  {uploading ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <Check className="size-3.5" />
                  )}
                  Crop &amp; Upload
                </button>
              </div>
            </div>
          </div>
        ) : !resolvedPreviewUrl ? (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border/80 bg-card/60 px-4 py-8 text-center transition hover:border-primary/60 hover:bg-card"
          >
            <ImagePlus className="size-7 text-primary" />
            <div className="text-xs font-bold text-foreground">Click to upload banner image</div>
            <p className="max-w-xs text-[11px] text-muted-foreground">
              PNG, JPG, or WebP. Interactive cropper lets you frame the artwork cleanly behind your
              top-left title and subtitle.
            </p>
          </button>
        ) : null}

        {/* Live 1:1 WYSIWYG Mobile Preview */}
        {resolvedPreviewUrl && !rawObjectUrl && (
          <div className="mt-2">
            <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold text-muted-foreground">
              <span>Live Mobile Preview (WYSIWYG 1:1)</span>
              <span className="rounded bg-secondary px-1.5 py-0.5 font-mono text-[10px]">
                {modeBadge ?? fontFamily}
              </span>
            </div>
            <div className="mx-auto w-full max-w-[340px] overflow-hidden rounded-[22px] border border-white/15 bg-[#0E1117] shadow-2xl">
              <div className="relative aspect-[16/10] w-full overflow-hidden">
                <img
                  src={resolvedPreviewUrl}
                  alt={title || "Mobile Banner Preview"}
                  className="h-full w-full object-cover"
                />
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{ background: vignetteGradient }}
                />
                {/* Top-Left / Aligned Title & Subtitle INSIDE image */}
                {(showRevvLogo || title.trim().length > 0 || subtitle.trim().length > 0) && (
                  <div className={`absolute left-4 right-14 top-4 ${alignClass}`}>
                    {showRevvLogo && (
                      <div
                        className={`mb-1.5 inline-flex items-center rounded-md bg-black/55 px-2 py-0.5 text-[10px] font-black tracking-tight text-white backdrop-blur-sm`}
                      >
                        REVV<span className="text-[#E50914]">.</span>
                      </div>
                    )}
                    {title.trim().length > 0 && (
                      <p
                        className={`line-clamp-2 text-[14px] font-bold leading-snug tracking-tight ${titleColorClass} ${isLightOverlay ? "" : "drop-shadow-[0_1px_6px_rgba(0,0,0,0.72)]"}`}
                        style={{ fontFamily: activeFontCss }}
                      >
                        {title}
                      </p>
                    )}
                    {subtitle.trim().length > 0 && (
                      <p
                        className={`line-clamp-2 text-[11px] font-medium leading-snug ${subtitleColorClass} ${isLightOverlay ? "" : "drop-shadow-[0_1px_4px_rgba(0,0,0,0.72)]"}`}
                        style={{
                          fontFamily: activeFontCss,
                          marginTop: `${titleSubtitleGap}px`,
                        }}
                      >
                        {subtitle}
                      </p>
                    )}
                  </div>
                )}

                {variant === "top_banner" ? (
                  <div
                    aria-hidden="true"
                    className="absolute right-3 top-3 flex size-7 items-center justify-center rounded-full border border-white/25 bg-black/55 text-white backdrop-blur-sm"
                  >
                    <X className="size-3.5" />
                  </div>
                ) : (
                  <div
                    aria-hidden="true"
                    className="absolute right-3 top-3 rounded-full bg-primary px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-white"
                  >
                    PASS
                  </div>
                )}

                {actionUrl && actionUrl.trim().length > 0 && variant === "top_banner" && (
                  <div className="absolute bottom-3.5 left-4">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#E50914] px-3 py-1 text-[11px] font-extrabold text-white shadow">
                      Explore →
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
