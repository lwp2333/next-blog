"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { PlogEntry, PlogMedia } from "@/lib/plog";

type PlogGalleryProps = {
  items: PlogEntry[];
};

type LaunchRect = {
  top: number;
  left: number;
  width: number;
  height: number;
  borderRadius: string;
};

const VIDEO_EXTENSIONS = [".mp4", ".webm", ".ogg", ".ogv", ".mov", ".m4v"];

function formatDate(value: string) {
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(value));
}

function getMediaSourcePath(src: string) {
  return src.split("#")[0].split("?")[0].toLowerCase();
}

function isVideoMedia(media: Pick<PlogMedia, "src">) {
  const normalizedSrc = getMediaSourcePath(media.src);

  return VIDEO_EXTENSIONS.some((extension) =>
    normalizedSrc.endsWith(extension),
  );
}

function getVideoMimeType(src: string) {
  const normalizedSrc = getMediaSourcePath(src);

  if (normalizedSrc.endsWith(".mp4") || normalizedSrc.endsWith(".m4v")) {
    return "video/mp4";
  }

  if (normalizedSrc.endsWith(".webm")) {
    return "video/webm";
  }

  if (normalizedSrc.endsWith(".ogg") || normalizedSrc.endsWith(".ogv")) {
    return "video/ogg";
  }

  if (normalizedSrc.endsWith(".mov")) {
    return "video/quicktime";
  }

  return undefined;
}

type PlogMediaSurfaceProps = {
  media: PlogMedia;
  className: string;
  sizes?: string;
  shouldPlay?: boolean;
  loop?: boolean;
  controls?: boolean;
  muted?: boolean;
  preload?: "none" | "metadata" | "auto";
  resetOnPause?: boolean;
};

function PlogMediaSurface({
  media,
  className,
  sizes,
  shouldPlay = false,
  loop = false,
  controls = false,
  muted = true,
  preload = "metadata",
  resetOnPause = false,
}: PlogMediaSurfaceProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const videoMimeType = getVideoMimeType(media.src);
  const isVideo = isVideoMedia(media);

  useEffect(() => {
    if (!isVideo) {
      return;
    }

    const videoElement = videoRef.current;

    if (!videoElement) {
      return;
    }

    if (shouldPlay) {
      videoElement.muted = muted;
      const playAttempt = videoElement.play();

      if (playAttempt !== undefined) {
        playAttempt.catch(() => undefined);
      }

      return;
    }

    videoElement.pause();

    if (resetOnPause) {
      videoElement.currentTime = 0;
    }
  }, [isVideo, media.src, muted, resetOnPause, shouldPlay]);

  if (isVideo) {
    return (
      <video
        ref={videoRef}
        width={media.width}
        height={media.height}
        className={className}
        muted={muted}
        loop={loop}
        playsInline
        preload={preload}
        controls={controls}
        autoPlay={shouldPlay}
        aria-label={media.alt}
      >
        <source src={media.src} type={videoMimeType} />
        {media.alt}
      </video>
    );
  }

  return (
    <Image
      src={media.src}
      alt={media.alt}
      width={media.width}
      height={media.height}
      className={className}
      sizes={sizes}
    />
  );
}

type CarouselArrowProps = {
  direction: "left" | "right";
  label: string;
  onClick: () => void;
  className?: string;
};

function CarouselArrow({
  direction,
  label,
  onClick,
  className,
}: CarouselArrowProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`absolute top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/16 bg-[rgba(10,8,6,0.45)] text-white backdrop-blur hover:bg-[rgba(10,8,6,0.68)] ${className ?? ""}`}
    >
      <svg
        viewBox="0 0 24 24"
        className="h-5 w-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {direction === "left" ? (
          <path d="M15 18 9 12l6-6" />
        ) : (
          <path d="m9 18 6-6-6-6" />
        )}
      </svg>
    </button>
  );
}

function getDialogLaunchTransform(originRect: LaunchRect, dialogRect: DOMRect) {
  const originCenterX = originRect.left + originRect.width / 2;
  const originCenterY = originRect.top + originRect.height / 2;
  const dialogCenterX = dialogRect.left + dialogRect.width / 2;
  const dialogCenterY = dialogRect.top + dialogRect.height / 2;

  return {
    translateX: originCenterX - dialogCenterX,
    translateY: originCenterY - dialogCenterY,
    scaleX: Math.min(Math.max(originRect.width / dialogRect.width, 0.24), 0.96),
    scaleY: Math.min(
      Math.max(originRect.height / dialogRect.height, 0.22),
      0.96,
    ),
  };
}

export function PlogGallery({ items }: PlogGalleryProps) {
  const [activeItemIndex, setActiveItemIndex] = useState<number | null>(null);
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [hoveredItemIndex, setHoveredItemIndex] = useState<number | null>(null);
  const [launchRect, setLaunchRect] = useState<LaunchRect | null>(null);
  const dialogRef = useRef<HTMLElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const isClosingRef = useRef(false);

  const activeItem =
    activeItemIndex === null ? null : (items[activeItemIndex] ?? null);
  const activeMedia = activeItem?.media[activeMediaIndex] ?? null;

  function resetDialogState() {
    setActiveItemIndex(null);
    setActiveMediaIndex(0);
    setHoveredItemIndex(null);
    setLaunchRect(null);
    isClosingRef.current = false;
  }

  function openDialog(index: number, element: HTMLButtonElement) {
    const rect = element.getBoundingClientRect();
    const computedStyle = window.getComputedStyle(element);

    isClosingRef.current = false;
    setHoveredItemIndex(null);
    setLaunchRect({
      top: rect.top,
      left: rect.left,
      width: rect.width,
      height: rect.height,
      borderRadius: computedStyle.borderRadius,
    });
    setActiveItemIndex(index);
    setActiveMediaIndex(0);
  }

  const closeDialog = useCallback(() => {
    if (isClosingRef.current) {
      return;
    }

    const dialog = dialogRef.current;
    const overlay = overlayRef.current;

    if (
      !dialog ||
      !overlay ||
      !launchRect ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      resetDialogState();
      return;
    }

    isClosingRef.current = true;

    const dialogRect = dialog.getBoundingClientRect();
    const { translateX, translateY, scaleX, scaleY } = getDialogLaunchTransform(
      launchRect,
      dialogRect,
    );

    overlay.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 180,
      easing: "ease-in",
      fill: "forwards",
    });

    const closeAnimation = dialog.animate(
      [
        {
          transform: "translate3d(0px, 0px, 0px) scale(1)",
          opacity: 1,
          borderRadius: "2rem",
        },
        {
          transform: `translate3d(${translateX}px, ${translateY}px, 0px) scale(${scaleX}, ${scaleY})`,
          opacity: 0.38,
          borderRadius: launchRect.borderRadius,
        },
      ],
      {
        duration: 260,
        easing: "cubic-bezier(0.65, 0, 0.35, 1)",
        fill: "forwards",
      },
    );

    closeAnimation.onfinish = () => {
      resetDialogState();
    };

    closeAnimation.oncancel = () => {
      resetDialogState();
    };
  }, [launchRect]);

  useLayoutEffect(() => {
    if (!activeItem || !launchRect) {
      return;
    }

    const dialog = dialogRef.current;
    const overlay = overlayRef.current;

    if (
      !dialog ||
      !overlay ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const dialogRect = dialog.getBoundingClientRect();
    const { translateX, translateY, scaleX, scaleY } = getDialogLaunchTransform(
      launchRect,
      dialogRect,
    );

    overlay.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 220,
      easing: "ease-out",
      fill: "both",
    });

    dialog.animate(
      [
        {
          transform: `translate3d(${translateX}px, ${translateY}px, 0px) scale(${scaleX}, ${scaleY})`,
          opacity: 0.4,
          borderRadius: launchRect.borderRadius,
        },
        {
          transform: "translate3d(0px, 0px, 0px) scale(1)",
          opacity: 1,
          borderRadius: "2rem",
        },
      ],
      {
        duration: 420,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        fill: "both",
      },
    );
  }, [activeItem, launchRect]);

  useEffect(() => {
    if (!activeItem) {
      return;
    }

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeDialog();
      }

      if (event.key === "ArrowRight") {
        setActiveMediaIndex(
          (current) => (current + 1) % activeItem.media.length,
        );
      }

      if (event.key === "ArrowLeft") {
        setActiveMediaIndex(
          (current) =>
            (current - 1 + activeItem.media.length) % activeItem.media.length,
        );
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeItem, closeDialog]);

  return (
    <>
      <div className="columns-2 gap-3 sm:columns-2 lg:columns-3 xl:columns-4 2xl:columns-5">
        {items.map((item, index) => {
          const cover = item.media[0];
          const remainingTags = item.tags.length - 2;
          const shouldPlayCover =
            hoveredItemIndex === index && isVideoMedia(cover);

          return (
            <article key={item.slug} className="mb-3 break-inside-avoid">
              <button
                type="button"
                onClick={(event) => {
                  openDialog(index, event.currentTarget);
                }}
                onMouseEnter={() => {
                  setHoveredItemIndex(index);
                }}
                onMouseLeave={() => {
                  setHoveredItemIndex((current) =>
                    current === index ? null : current,
                  );
                }}
                onFocus={() => {
                  setHoveredItemIndex(index);
                }}
                onBlur={() => {
                  setHoveredItemIndex((current) =>
                    current === index ? null : current,
                  );
                }}
                className="group border-border w-full overflow-hidden rounded-[1.18rem] border bg-white/82 text-left shadow-[0_14px_40px_rgba(78,49,26,0.08)] transition hover:-translate-y-1 hover:shadow-[0_20px_56px_rgba(78,49,26,0.12)]"
              >
                <div className="relative overflow-hidden bg-[#eadccd]">
                  <PlogMediaSurface
                    media={cover}
                    className="h-auto w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                    sizes="(max-width: 640px) 50vw, (max-width: 1280px) 33vw, 25vw"
                    shouldPlay={shouldPlayCover}
                    loop
                    muted
                    preload="metadata"
                    resetOnPause
                  />
                  <div className="absolute inset-x-0 top-0 flex items-center justify-end p-3 sm:p-3.5">
                    <span className="text-foreground rounded-full bg-white/82 px-2.5 py-0.5 text-[0.68rem] sm:px-3 sm:text-[0.7rem]">
                      {item.media.length} 张
                    </span>
                  </div>
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[rgba(19,14,11,0.86)] via-[rgba(19,14,11,0.38)] to-transparent px-2.5 pt-8 pb-2.5 sm:px-3 sm:pt-9 sm:pb-3">
                    <p className="line-clamp-2 text-[0.68rem] leading-4 text-[#fff1e3] sm:text-[0.76rem] sm:leading-5">
                      {cover.caption}
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5 px-3 py-2.5 sm:px-3.5 sm:py-3">
                  <div className="text-muted flex items-center justify-between gap-2 text-[0.66rem] sm:text-[0.7rem]">
                    <span className="min-w-0 truncate font-medium">
                      {item.location}
                    </span>
                    <span className="shrink-0">
                      {formatDate(item.publishedAt)}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h2 className="text-foreground line-clamp-2 font-serif text-[0.8rem] leading-[1.16] tracking-[-0.018em] sm:text-[1rem]">
                      {item.title}
                    </h2>
                    <p className="text-muted line-clamp-2 hidden text-[0.74rem] leading-5.5 sm:block sm:text-[0.78rem] sm:leading-6">
                      {item.summary}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {item.tags.slice(0, 2).map((tag) => (
                      <span
                        key={tag}
                        className="text-muted rounded-full bg-[#f3e6d8] px-2 py-0.5 text-[0.66rem]"
                      >
                        #{tag}
                      </span>
                    ))}
                    {remainingTags > 0 ? (
                      <span className="text-muted rounded-full bg-[#f7ede2] px-2 py-0.5 text-[0.66rem]">
                        +{remainingTags}
                      </span>
                    ) : null}
                  </div>
                </div>
              </button>
            </article>
          );
        })}
      </div>

      {activeItem && activeMedia ? (
        <div
          ref={overlayRef}
          className="fixed inset-0 z-50 overflow-y-auto bg-[rgba(28,21,18,0.72)] p-4 backdrop-blur-sm sm:p-6"
          role="presentation"
          onClick={() => {
            closeDialog();
          }}
        >
          <div className="flex min-h-full items-start justify-center py-4 sm:py-6 lg:items-center lg:py-0">
            <section
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="plog-dialog-title"
              className="border-border relative grid w-full max-w-6xl overflow-hidden rounded-[2rem] border bg-[#fbf5ee] shadow-[0_28px_90px_rgba(17,12,9,0.35)] will-change-transform lg:h-[90vh] lg:min-h-0 lg:grid-cols-[1.08fr_0.92fr]"
              onClick={(event) => event.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => {
                  closeDialog();
                }}
                className="absolute top-4 right-4 z-10 rounded-full bg-[rgba(33,26,22,0.75)] px-3 py-1.5 text-[0.75rem] font-medium text-[#f8efe4] backdrop-blur hover:bg-[rgba(33,26,22,0.9)]"
              >
                关闭
              </button>

              <div className="bg-[#1f1915] p-4 sm:p-5 lg:min-h-0 lg:p-6">
                <div className="relative overflow-hidden rounded-[1.5rem] bg-[#2f241d]">
                  <PlogMediaSurface
                    key={activeMedia.src}
                    media={activeMedia}
                    className="h-auto w-full object-cover lg:max-h-[72vh]"
                    shouldPlay={isVideoMedia(activeMedia)}
                    controls={isVideoMedia(activeMedia)}
                    muted={isVideoMedia(activeMedia)}
                    preload="auto"
                  />

                  {activeItem.media.length > 1 ? (
                    <>
                      <CarouselArrow
                        direction="left"
                        label="查看上一张图片"
                        className="left-3 sm:left-4"
                        onClick={() => {
                          setActiveMediaIndex(
                            (current) =>
                              (current - 1 + activeItem.media.length) %
                              activeItem.media.length,
                          );
                        }}
                      />
                      <CarouselArrow
                        direction="right"
                        label="查看下一张图片"
                        className="right-3 sm:right-4"
                        onClick={() => {
                          setActiveMediaIndex(
                            (current) =>
                              (current + 1) % activeItem.media.length,
                          );
                        }}
                      />
                    </>
                  ) : null}
                </div>

                <div className="mt-4 flex items-center justify-between gap-3 text-[#f3e1d0]">
                  <div>
                    <p className="text-[0.68rem] font-semibold tracking-[0.18em] text-[#eec39f] uppercase">
                      Gallery
                    </p>
                    <p className="mt-1 text-[0.82rem] leading-6 text-[#f7eadf]">
                      {activeMedia.caption}
                    </p>
                  </div>
                  <p className="shrink-0 rounded-full border border-white/12 px-3 py-1 text-[0.76rem]">
                    {activeMediaIndex + 1} / {activeItem.media.length}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-6 p-6 sm:p-8 lg:min-h-0 lg:p-9">
                <header className="space-y-4 border-b border-[rgba(33,26,22,0.09)] pb-6">
                  <p className="text-accent text-[0.68rem] font-semibold tracking-[0.22em] uppercase">
                    Plog Detail
                  </p>
                  <div className="space-y-3">
                    <h2
                      id="plog-dialog-title"
                      className="text-foreground font-serif text-[1.6rem] leading-[1.08] tracking-[-0.02em] sm:text-[1.2rem]"
                    >
                      {activeItem.title}
                    </h2>
                    <p className="text-muted text-[0.8rem] leading-6 sm:text-[1rem] sm:leading-7">
                      {activeItem.summary}
                    </p>
                  </div>

                  <div className="grid gap-3 rounded-[1.4rem] bg-white/82 p-4 sm:grid-cols-2">
                    <div>
                      <p className="text-accent text-[0.64rem] font-semibold tracking-[0.18em] uppercase">
                        地点
                      </p>
                      <p className="text-foreground mt-2 text-[0.9rem]">
                        {activeItem.location}
                      </p>
                    </div>
                    <div>
                      <p className="text-accent text-[0.64rem] font-semibold tracking-[0.18em] uppercase">
                        发布时间
                      </p>
                      <p className="text-foreground mt-2 text-[0.9rem]">
                        {formatDate(activeItem.publishedAt)}
                      </p>
                    </div>
                  </div>
                </header>

                <div className="plog-detail-scroll text-muted space-y-3 text-[0.92rem] leading-8 lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:pr-2">
                  {activeItem.details.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>

                <section className="rounded-[1.5rem] border border-[rgba(33,26,22,0.08)] bg-[#fffaf4] p-5">
                  <p className="text-accent text-[0.66rem] font-semibold tracking-[0.18em] uppercase">
                    当前图片说明
                  </p>
                  <p className="text-foreground/90 mt-3 text-[0.9rem] leading-7">
                    {activeMedia.caption}
                  </p>
                </section>

                <div className="flex flex-wrap gap-2">
                  {activeItem.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-muted rounded-full bg-[#f3e6d8] px-3 py-1.5 text-[0.76rem]"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            </section>
          </div>
        </div>
      ) : null}
    </>
  );
}
