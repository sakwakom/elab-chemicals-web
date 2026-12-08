"use client";

import { useRef, useState } from "react";
import {
  FileText,
  FolderOpen,
  Image as ImageIcon,
  Loader2,
  Plus,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type { MediaLibraryItem } from "@/app/api/admin/media/route";
import type { DocFolder, ImageFolder, MediaKind } from "@/features/media/validation";

interface AssetPickerFieldProps {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  kind?: MediaKind;
  folder?: ImageFolder | DocFolder;
  placeholder?: string;
  helperText?: string;
}

export function AssetPickerField({
  label,
  value,
  onChange,
  kind = "image",
  folder = kind === "pdf" ? "sds" : "uploads",
  placeholder,
  helperText,
}: AssetPickerFieldProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [loadingLib, setLoadingLib] = useState(false);
  const [libraryItems, setLibraryItems] = useState<MediaLibraryItem[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadLibrary = async () => {
    setLibraryOpen(true);
    setLoadingLib(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/admin/media?kind=${kind}`);
      const json = (await res.json()) as {
        ok: boolean;
        files?: MediaLibraryItem[];
        error?: string;
      };
      if (res.ok && json.ok && json.files) {
        setLibraryItems(json.files);
      } else {
        setErrorMsg(json.error ?? "Unable to load media library.");
      }
    } catch {
      setErrorMsg("Network error loading media library.");
    } finally {
      setLoadingLib(false);
    }
  };

  const handleUpload = async (file: File | undefined) => {
    if (!file || uploading) return;
    setUploading(true);
    setErrorMsg(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("kind", kind);
      formData.append("folder", folder);

      const res = await fetch("/api/admin/media", {
        method: "POST",
        body: formData,
      });
      const json = (await res.json()) as {
        ok: boolean;
        url?: string;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.url) {
        setErrorMsg(json.error ?? "Upload failed.");
        return;
      }
      onChange(json.url);
    } catch {
      setErrorMsg("Network error during upload.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleDeleteFromLibrary = async (url: string) => {
    setErrorMsg(null);
    try {
      const res = await fetch("/api/admin/media", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setErrorMsg(json.error ?? "Unable to delete file.");
        return;
      }
      setLibraryItems((prev) => prev.filter((item) => item.url !== url));
      if (value === url) onChange("");
    } catch {
      setErrorMsg("Network error deleting file.");
    }
  };

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-(--color-brand-navy)">
          {label}
        </span>
        {helperText && (
          <span className="text-[11px] text-(--color-muted)">{helperText}</span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {/* Live Preview */}
        {kind === "image" ? (
          <div className="flex h-11 w-14 shrink-0 items-center justify-center overflow-hidden rounded-md border border-(--color-border) bg-(--color-surface)">
            {value ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={value}
                alt={label}
                className="h-full w-full object-cover"
              />
            ) : (
              <ImageIcon className="h-4 w-4 text-(--color-muted)" aria-hidden="true" />
            )}
          </div>
        ) : (
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-(--color-border) bg-(--color-surface)">
            <FileText
              className={`h-4 w-4 ${
                value ? "text-(--color-eco)" : "text-(--color-muted)"
              }`}
              aria-hidden="true"
            />
          </div>
        )}

        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={
            placeholder ??
            (kind === "pdf"
              ? "/docs/sds/file.pdf or https://..."
              : "/images/... or https://...")
          }
          className="min-h-11 min-w-44 flex-1 rounded-md border border-(--color-border) bg-white px-3 text-xs font-mono"
        />

        <input
          ref={fileInputRef}
          type="file"
          accept={
            kind === "pdf"
              ? "application/pdf,.pdf"
              : "image/webp,image/png,image/jpeg,.webp,.png,.jpg,.jpeg"
          }
          className="hidden"
          onChange={(e) => handleUpload(e.target.files?.[0])}
        />

        <button
          type="button"
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
          data-hint={kind === "pdf" ? "Upload PDF file" : "Upload image file"}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-md border border-(--color-brand-blue) bg-(--color-nav-active-bg) px-3 text-xs font-bold text-(--color-brand-navy) disabled:opacity-50"
        >
          {uploading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {uploading ? "Uploading..." : "Upload"}
        </button>

        <button
          type="button"
          onClick={loadLibrary}
          data-hint="Pick from uploaded site library"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-md border border-(--color-border) bg-white px-3 text-xs font-semibold text-(--color-text) hover:border-(--color-brand-blue)"
        >
          <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
          Library
        </button>

        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            data-hint="Clear selected file link"
            aria-label={`Clear ${label}`}
            className="inline-flex min-h-11 items-center justify-center rounded-md border border-red-200 bg-white px-2.5 text-(--color-primary) hover:bg-red-50"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {errorMsg && (
        <p className="text-xs font-semibold text-(--color-primary)">{errorMsg}</p>
      )}

      {/* Library Modal */}
      {libraryOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${label} Media Library`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f3d68]/50 p-4"
        >
          <div className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-(--color-border) px-5 py-3.5">
              <div>
                <h3 className="text-base font-bold text-(--color-brand-navy)">
                  {kind === "pdf" ? "Site PDF Library (/docs)" : "Site Image Library (/images)"}
                </h3>
                <p className="text-xs text-(--color-muted)">
                  Select an existing file or delete unused uploads.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLibraryOpen(false)}
                aria-label="Close library"
                className="flex h-10 w-10 items-center justify-center rounded-md border border-(--color-border)"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {loadingLib ? (
                <p className="text-sm text-(--color-muted)">Loading library files...</p>
              ) : libraryItems.length === 0 ? (
                <p className="text-sm text-(--color-muted)">
                  No {kind === "pdf" ? "PDFs" : "images"} found yet. Use the Upload button
                  to add one.
                </p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
                  {libraryItems.map((item) => {
                    const isLogo =
                      item.url === "/images/elab-logo.jpg" ||
                      item.url === "/images/elab-logo.svg";
                    return (
                      <div
                        key={item.url}
                        className="flex flex-col justify-between rounded-lg border border-(--color-border) bg-(--color-surface) p-3"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            onChange(item.url);
                            setLibraryOpen(false);
                          }}
                          className="text-left"
                        >
                          {item.kind === "image" ? (
                            <div className="h-28 overflow-hidden rounded-md bg-white">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={item.url}
                                alt={item.name}
                                className="h-full w-full object-cover"
                              />
                            </div>
                          ) : (
                            <div className="flex h-20 items-center justify-center rounded-md bg-white">
                              <FileText
                                className="h-8 w-8 text-(--color-brand-blue)"
                                aria-hidden="true"
                              />
                            </div>
                          )}
                          <p className="mt-2 truncate text-xs font-bold text-(--color-text)">
                            {item.name}
                          </p>
                          <p className="truncate font-mono text-[10px] text-(--color-muted)">
                            {item.folder} · {Math.max(1, Math.round(item.sizeBytes / 1024))} KB
                          </p>
                        </button>

                        {!isLogo && (
                          <button
                            type="button"
                            onClick={() => handleDeleteFromLibrary(item.url)}
                            data-hint="Delete file from disk"
                            className="mt-2 inline-flex min-h-8 items-center justify-center gap-1 rounded border border-red-200 bg-white px-2 text-[11px] font-semibold text-(--color-primary) hover:bg-red-50"
                          >
                            <Trash2 className="h-3 w-3" aria-hidden="true" />
                            Delete
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface MultiImagePickerFieldProps {
  label: string;
  urls: string[];
  onChange: (nextUrls: string[]) => void;
  folder?: ImageFolder;
}

export function MultiImagePickerField({
  label,
  urls,
  onChange,
  folder = "products",
}: MultiImagePickerFieldProps) {
  const addSlot = () => onChange([...urls, ""]);

  return (
    <div className="space-y-3 rounded-lg border border-(--color-border) bg-(--color-surface) p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-bold text-(--color-brand-navy) uppercase">
            {label} ({urls.filter(Boolean).length})
          </p>
          <p className="text-[11px] text-(--color-muted)">
            Add one or more product photos. Multiple photos appear in a scrollable gallery.
          </p>
        </div>
        <button
          type="button"
          onClick={addSlot}
          data-hint="Add another product image slot"
          className="inline-flex min-h-9 items-center gap-1 rounded-md bg-(--color-brand-navy) px-3 text-xs font-bold text-white"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Add Image
        </button>
      </div>

      {urls.length === 0 ? (
        <p className="text-xs text-(--color-muted)">
          No images attached yet. Click &ldquo;Add Image&rdquo; to upload or pick from Library.
        </p>
      ) : (
        <div className="space-y-2.5">
          {urls.map((url, idx) => (
            <div
              key={idx}
              className="rounded-md border border-(--color-border) bg-white p-3"
            >
              <div className="mb-1.5 flex items-center justify-between">
                <span className="font-mono text-[11px] font-bold text-(--color-brand-blue)">
                  Photo #{idx + 1} {idx === 0 ? "(Primary)" : ""}
                </span>
                <button
                  type="button"
                  onClick={() => onChange(urls.filter((_, i) => i !== idx))}
                  data-hint="Remove this photo slot"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-(--color-primary) hover:underline"
                >
                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                  Remove Slot
                </button>
              </div>
              <AssetPickerField
                label={`Product Image ${idx + 1}`}
                value={url}
                kind="image"
                folder={folder}
                onChange={(next) => {
                  const copy = [...urls];
                  copy[idx] = next;
                  onChange(copy);
                }}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}