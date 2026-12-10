/* @refresh skip */
/** @jsxImportSource react */
import { useEffect, useRef, useState } from "react";

const MAX_SCALE = 5;
const IDENTITY = { s: 1, x: 0, y: 0 };

type Props = {
  src: string;
  alt?: string;
  title?: string;
  overlay?: boolean;
  className?: string;
  excludeSelector?: string;
};

export default function ImagePreviewer({
  src,
  alt = "",
  title,
  overlay = false,
  className,
  excludeSelector,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const [view, setView] = useState(IDENTITY);
  const [smooth, setSmooth] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  //
  // helpers
  //
  const reset = () => setView(IDENTITY);

  // ripple click
  function addRipple(e: React.MouseEvent<HTMLElement>) {
    const host = e.currentTarget as HTMLElement;
    const rect = host.getBoundingClientRect();

    const size = Math.max(rect.width, rect.height);
    const x = e.clientX - rect.left - size / 2;
    const y = e.clientY - rect.top - size / 2;

    if (getComputedStyle(host).position === "static")
      host.style.position = "relative";
    if (getComputedStyle(host).overflow !== "hidden")
      host.style.overflow = "hidden";

    const span = document.createElement("span");
    span.className = "rb-ripple";
    span.style.width = `${size}px`;
    span.style.height = `${size}px`;
    span.style.left = `${x}px`;
    span.style.top = `${y}px`;

    host.appendChild(span);
    span.addEventListener("animationend", () => span.remove(), {
      once: true,
    });
  }

  //
  // show / close
  //
  const show = () => {
    dialogRef.current?.showModal();
    setIsOpen(true);
  };

  const softClose = () => {
    if (!dialogRef.current) return;
    setIsAnimating(true);
    setIsOpen(false);
    setTimeout(() => {
      dialogRef.current?.close();
      setIsAnimating(false);
      reset();
    }, 180); // sesuai transition CSS
  };

  //
  // zoom & pan
  //
  // Keeps the image inside the viewport. offsetWidth/Height ignore transforms,
  // so they are the image size at 100%.
  const clampView = (s: number, x: number, y: number) => {
    const root = rootRef.current,
      img = imgRef.current;
    const scale = Math.max(1, Math.min(MAX_SCALE, s));
    if (!root || !img) return IDENTITY;
    const maxX = Math.max(0, (img.offsetWidth * scale - root.clientWidth) / 2);
    const maxY = Math.max(0, (img.offsetHeight * scale - root.clientHeight) / 2);
    return {
      s: scale,
      x: Math.max(-maxX, Math.min(maxX, x)),
      y: Math.max(-maxY, Math.min(maxY, y)),
    };
  };

  // Zoom by a factor while the point under the cursor stays put.
  const zoomAt = (factor: number, clientX?: number, clientY?: number) => {
    const r = rootRef.current?.getBoundingClientRect();
    if (!r) return;
    const px = clientX === undefined ? 0 : clientX - r.left - r.width / 2;
    const py = clientY === undefined ? 0 : clientY - r.top - r.height / 2;
    setView((v) => {
      const s = Math.max(1, Math.min(MAX_SCALE, v.s * factor));
      const k = s / v.s;
      return clampView(s, px - (px - v.x) * k, py - (py - v.y) * k);
    });
  };

  const stepZoom = (factor: number) => {
    setSmooth(true);
    zoomAt(factor);
  };

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const pointers = new Map<number, { x: number; y: number }>();

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      setSmooth(false);
      // Proportional to the scroll amount; trackpad pinch arrives with ctrlKey.
      const delta = Math.max(-100, Math.min(100, e.deltaY * (e.deltaMode === 1 ? 16 : 1)));
      zoomAt(Math.exp(-delta * (e.ctrlKey ? 0.01 : 0.002)), e.clientX, e.clientY);
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      root.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      setSmooth(false);
    };
    const onMove = (e: PointerEvent) => {
      const prev = pointers.get(e.pointerId);
      if (!prev) return;
      const next = { x: e.clientX, y: e.clientY };
      pointers.set(e.pointerId, next);
      const other = [...pointers.entries()].find(([id]) => id !== e.pointerId)?.[1];
      if (other) {
        // two fingers: pinch
        const before = Math.hypot(prev.x - other.x, prev.y - other.y);
        const after = Math.hypot(next.x - other.x, next.y - other.y);
        if (before > 0) zoomAt(after / before, (next.x + other.x) / 2, (next.y + other.y) / 2);
      } else {
        setView((v) => clampView(v.s, v.x + next.x - prev.x, v.y + next.y - prev.y));
      }
    };
    const onUp = (e: PointerEvent) => pointers.delete(e.pointerId);
    const onDouble = (e: MouseEvent) => {
      setSmooth(true);
      setView((v) => {
        if (v.s > 1) return IDENTITY;
        const r = root.getBoundingClientRect();
        const px = e.clientX - r.left - r.width / 2;
        const py = e.clientY - r.top - r.height / 2;
        return clampView(2.5, px * -1.5, py * -1.5);
      });
    };
    const onResize = () => setView((v) => clampView(v.s, v.x, v.y));

    root.addEventListener("wheel", onWheel, { passive: false });
    root.addEventListener("pointerdown", onDown);
    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerup", onUp);
    root.addEventListener("pointercancel", onUp);
    root.addEventListener("dblclick", onDouble);
    window.addEventListener("resize", onResize);
    return () => {
      root.removeEventListener("wheel", onWheel);
      root.removeEventListener("pointerdown", onDown);
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerup", onUp);
      root.removeEventListener("pointercancel", onUp);
      root.removeEventListener("dblclick", onDouble);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  //
  // overlay klik
  //
  const handleOverlayClick: React.MouseEventHandler<HTMLButtonElement> = (e) => {
    if (excludeSelector) {
      const rootEl = e.currentTarget.parentElement as Element | null;
      const target = e.target as Element;
      if (rootEl) {
        for (const el of rootEl.querySelectorAll(excludeSelector)) {
          if (el.contains(target)) return;
        }
      }
    }
    show();
  };

  //
  // close via backdrop
  //
  const onDialogClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (e.target === dlg) return softClose();

    const panel = panelRef.current;
    if (panel) {
      const r = panel.getBoundingClientRect();
      const x = e.clientX,
        y = e.clientY;
      const inside = x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
      if (!inside) softClose();
    }
  };

  //
  // render
  //
  return (
    <>
      {overlay ? (
        <button
          type="button"
          onClick={handleOverlayClick}
          aria-label="Open certificate preview"
          className={className ?? "absolute inset-0 z-10 pointer-events-auto"}
        />
      ) : (
        <button
          type="button"
          onClick={(e) => { addRipple(e); show(); }}
          className={
            className ??
            "relative overflow-hidden shrink-0 grid place-items-center rounded-xl " +
            "w-16 h-16 md:w-32 md:h-32 " +
            "focus:outline-none focus:ring-2 focus:ring-[#0048BF] " +
            "transition-transform duration-150 active:scale-95 hover:scale-[0.985]"
          }
          aria-label="Open preview"
        >
          <img
            src={src}
            alt={alt}
            className="w-12 h-12 md:w-24 md:h-24"
            loading="lazy"
            decoding="async"
          />
        </button>
      )}

      <dialog
        ref={dialogRef}
        className="backdrop:bg-black/60 p-0 rounded-2xl m-auto w-[min(92vw,1000px)] max-h-[90vh]"
        onClick={onDialogClick}
        onCancel={(ev) => {
          ev.preventDefault();
          softClose();
        }}
      >
        <div
          ref={panelRef}
          data-open={isOpen ? "y" : "n"}
          className={[
            "relative bg-white rounded-2xl overflow-hidden flex flex-col",
            "transition-all duration-200",
            "data-[open=n]:opacity-0 data-[open=n]:translate-y-[6px] data-[open=n]:scale-[0.985] data-[open=n]:blur-[2px]",
            "data-[open=y]:opacity-100 data-[open=y]:translate-y-0   data-[open=y]:scale-100      data-[open=y]:blur-0",
          ].join(" ")}
        >
          <div className="flex items-center justify-between gap-2 p-2 border-b">
            <div className="text-sm font-medium truncate px-1">{title || alt}</div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => stepZoom(1 / 1.4)}
                aria-label="Zoom out"
                disabled={view.s <= 1}
                className="px-2 py-1 rounded border text-sm disabled:opacity-40"
              >
                −
              </button>
              <button
                onClick={() => { setSmooth(true); reset(); }}
                className="px-2 py-1 rounded border text-sm"
              >
                {Math.round(view.s * 100)}%
              </button>
              <button
                onClick={() => stepZoom(1.4)}
                aria-label="Zoom in"
                disabled={view.s >= MAX_SCALE}
                className="px-2 py-1 rounded border text-sm disabled:opacity-40"
              >
                +
              </button>
            </div>
          </div>

          <div
            ref={rootRef}
            style={{ height: "min(70vh, 80dvh)" }}
            className={[
              "relative bg-neutral-50 flex items-center justify-center overflow-hidden p-2 md:p-3 touch-none",
              view.s > 1 ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in",
            ].join(" ")}
          >
            <img
              ref={imgRef}
              src={src}
              alt={alt}
              draggable={false}
              className={[
                "select-none max-w-full max-h-full object-contain",
                smooth ? "transition-[transform,opacity] duration-200" : "transition-opacity duration-150",
                isOpen ? "opacity-100" : "opacity-0",
              ].join(" ")}
              style={{
                transform: `translate(${view.x}px, ${view.y}px) scale(${view.s})`,
                transformOrigin: "center center",
              }}
            />
          </div>

          <div className="flex items-center justify-between gap-2 p-2 border-t">
            <div className="text-xs text-gray-600 truncate px-1">{title || alt}</div>
            <button
              onClick={softClose}
              disabled={isAnimating}
              className="px-3 py-1 rounded border text-sm disabled:opacity-60"
            >
              Close
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
