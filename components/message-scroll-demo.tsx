"use client";

import type {
  Dispatch,
  MutableRefObject,
  PointerEvent,
  SetStateAction,
} from "react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

import { getMessageText } from "@/lib/ai";
import { chat } from "@/lib/data";
import { cn } from "@/lib/utils";

import { Bubble, BubbleContent } from "@/components/ui/bubble";
import { Card, CardContent } from "@/components/ui/card";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { Message, MessageContent } from "@/components/ui/message";
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
  useMessageScroller,
  useMessageScrollerVisibility,
} from "@/components/ui/message-scroller";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowUp02Icon, Attachment } from "@hugeicons/core-free-icons";

const messages = chat.get();
const userMessages = messages.filter((message) => message.role === "user");

type UserMessage = (typeof userMessages)[number];

const PHI = 1.61803398875;
const INV_PHI = 1 / PHI;

// Only ever transition color/background here. Anything that animates per
// pointer-frame (scale, opacity of the focus effect) is driven imperatively
// by the spring loop below, NOT by CSS transitions — mixing the two causes
// the transition to restart mid-flight on every index change, which is what
// produced the "clunky" / rubber-banding feel.
const STATE_TRANSITION = "transition-colors duration-200 ease-out";

const CONTENT_SHIFT_TRANSITION =
  "transition-transform duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)]";

// Spring tuning: smaller = snappier / more responsive, larger = floatier.
const FOCUS_SMOOTHING_TAU = 0.09; // seconds
const MAX_FRAME_DELTA = 0.05; // clamp huge deltas (tab switches, etc.)
const FOCUS_EPSILON = 0.002; // when to stop the rAF loop

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function lerp(min: number, max: number, progress: number) {
  return min + (max - min) * progress;
}

function getGoldenFalloff(distance: number) {
  return Math.pow(INV_PHI, distance);
}

function prefersReducedMotion() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function MessageScrollerVisibility() {
  const [outlineOpen, setOutlineOpen] = useState(false);
  const messageItemRefs = useRef(new Map<string, HTMLDivElement>());

  return (
    <MessageScrollerProvider scrollMargin={96}>
      <div className="relative z-10 flex h-svh max-h-svh min-h-0 w-full overflow-hidden supports-[height:100dvh]:h-dvh supports-[height:100dvh]:max-h-dvh">
        <Card className="flex h-full min-h-0 w-full flex-col overflow-hidden border-none bg-transparent p-0 shadow-none ring-0">
          <CardContent className="flex min-h-0 flex-1 overflow-hidden p-0">
            <MessageScroller className="min-h-0 flex-1">
              <MessageScrollerViewport className="h-full min-h-0 scroll-smooth">
                <MessageScrollerContent
                  className={cn(
                    "mx-auto flex w-full max-w-2xl flex-col gap-3 px-3 py-4 pb-6 sm:px-4 lg:px-0",
                    CONTENT_SHIFT_TRANSITION,
                    outlineOpen && "lg:-translate-x-52",
                  )}
                >
                  {messages.map((message) => {
                    const isUserMessage = message.role === "user";
                    const text = getMessageText(message);

                    return (
                      <div
                        key={message.id}
                        ref={(node) => {
                          if (node) {
                            messageItemRefs.current.set(message.id, node);
                          } else {
                            messageItemRefs.current.delete(message.id);
                          }
                        }}
                        data-message-id={message.id}
                        className="scroll-mt-3"
                      >
                        <MessageScrollerItem
                          messageId={message.id}
                          scrollAnchor={isUserMessage}
                        >
                          <Message align={isUserMessage ? "end" : "start"}>
                            <MessageContent>
                              <Bubble
                                variant={isUserMessage ? "tinted" : "ghost"}
                              >
                                <BubbleContent
                                  className={cn(
                                    "space-y-2 border-none",
                                    isUserMessage && "bg-white",
                                  )}
                                >
                                  {text
                                    .split(/\n\s*\n/)
                                    .map((paragraph) => paragraph.trim())
                                    .filter(Boolean)
                                    .map((paragraph, index) => (
                                      <p
                                        key={index}
                                        className="whitespace-pre-wrap text-sm leading-relaxed"
                                      >
                                        {paragraph}
                                      </p>
                                    ))}
                                </BubbleContent>
                              </Bubble>
                            </MessageContent>
                          </Message>
                        </MessageScrollerItem>
                      </div>
                    );
                  })}
                </MessageScrollerContent>
              </MessageScrollerViewport>

              <MessageScrollerButton />
            </MessageScroller>
          </CardContent>

          <div className="shrink-0 px-3 pb-[max(env(safe-area-inset-bottom),0.75rem)] pt-2 sm:px-4 sm:pb-6">
            <div
              className={cn(
                "mx-auto flex h-16 min-h-16 w-full max-w-2xl items-center justify-between gap-2 rounded-2xl border border-input bg-background/95 px-3 py-3 shadow-2xl shadow-secondary/15 backdrop-blur-sm",
                CONTENT_SHIFT_TRANSITION,
                outlineOpen && "lg:-translate-x-52",
              )}
            >
              <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-10 shrink-0 rounded-lg"
                  aria-label="Attach file"
                >
                  <HugeiconsIcon icon={Attachment} className="size-6" />
                </Button>

                <Textarea
                  className="h-10 min-h-10 flex-1 resize-none rounded-xl border-none bg-transparent text-base placeholder:text-base ring-0 focus-visible:ring-0 md:text-base dark:bg-transparent"
                  placeholder="Ask anything"
                  rows={1}
                />
              </div>

              <Button
                variant="default"
                size="icon"
                className="size-10 shrink-0 rounded-full"
                aria-label="Send message"
              >
                <HugeiconsIcon
                  icon={ArrowUp02Icon}
                  className="size-6 text-primary-foreground"
                  color="var(--primary-foreground)"
                />
              </Button>
            </div>
          </div>
        </Card>

        <TranscriptOutline
          open={outlineOpen}
          setOpen={setOutlineOpen}
          messageItemRefs={messageItemRefs}
        />
      </div>
    </MessageScrollerProvider>
  );
}

type TranscriptOutlineProps = {
  open: boolean;
  setOpen: Dispatch<SetStateAction<boolean>>;
  messageItemRefs: MutableRefObject<Map<string, HTMLDivElement>>;
};

function TranscriptOutline({
  open,
  setOpen,
  messageItemRefs,
}: TranscriptOutlineProps) {
  const { scrollToMessage } = useMessageScroller();
  const { currentAnchorId } = useMessageScrollerVisibility();

  const listRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const dotRefs = useRef<Array<HTMLSpanElement | null>>([]);

  // Animation state lives in refs, not React state — we mutate styles
  // directly on every rAF tick so a hover pass over the whole list never
  // triggers a React re-render (that's the other half of "smooth" on a
  // long transcript).
  const focusRef = useRef(0);
  const targetRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const lastFrameTimeRef = useRef<number | null>(null);
  const pointerActiveRef = useRef(false);

  const [mounted, setMounted] = useState(false);

  const currentIndex = useMemo(() => {
    return userMessages.findIndex((message) => message.id === currentAnchorId);
  }, [currentAnchorId]);

  const currentIndexFallback =
    currentIndex === -1 ? Math.max(0, userMessages.length - 1) : currentIndex;

  function applyFocusStyles(focus: number) {
    itemRefs.current.forEach((el, index) => {
      if (!el) return;
      const span = el.firstElementChild as HTMLElement | null;
      if (!span) return;

      const distance = Math.abs(index - focus);
      const falloff = getGoldenFalloff(distance);

      // Scale + opacity only — both are compositor properties, so this
      // never forces layout, no matter how fast the pointer moves.
      const scale = lerp(0.88, 1.18, falloff);
      const opacity = lerp(0.6, 1, falloff);

      span.style.transform = `scale(${scale})`;
      span.style.opacity = opacity.toFixed(3);

      // Font-weight changes glyph metrics and forces layout too, so we
      // snap it to a few coarse buckets instead of interpolating it
      // continuously — the scale/opacity motion carries the smoothness,
      // weight just adds emphasis at the very end.
      const weight = falloff > 0.78 ? "700" : falloff > 0.42 ? "600" : "500";
      if (span.style.fontWeight !== weight) {
        span.style.fontWeight = weight;
      }
    });0

    dotRefs.current.forEach((el, index) => {
      if (!el) return;
      const distance = Math.abs(index - focus);
      const falloff = getGoldenFalloff(distance);

      const scaleX = lerp(0.28, 1, falloff);
      const opacity = lerp(0.16, 0.95, falloff);

      el.style.transform = `scaleX(${scaleX})`;
      el.style.opacity = opacity.toFixed(3);
    });
  }

  function stepFocus(now: number) {
    const last = lastFrameTimeRef.current ?? now;
    const dt = clamp((now - last) / 1000, 0, MAX_FRAME_DELTA);
    lastFrameTimeRef.current = now;

    const smoothing = 1 - Math.exp(-dt / FOCUS_SMOOTHING_TAU);
    focusRef.current += (targetRef.current - focusRef.current) * smoothing;

    applyFocusStyles(focusRef.current);

    if (Math.abs(targetRef.current - focusRef.current) > FOCUS_EPSILON) {
      rafRef.current = requestAnimationFrame(stepFocus);
    } else {
      focusRef.current = targetRef.current;
      applyFocusStyles(focusRef.current);
      rafRef.current = null;
      lastFrameTimeRef.current = null;
    }
  }

  function setFocusTarget(next: number, options?: { immediate?: boolean }) {
    const clamped = clamp(next, 0, Math.max(0, userMessages.length - 1));
    targetRef.current = clamped;

    if (options?.immediate || prefersReducedMotion()) {
      focusRef.current = clamped;
      applyFocusStyles(clamped);
      if (rafRef.current != null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      lastFrameTimeRef.current = null;
      return;
    }

    if (rafRef.current == null) {
      rafRef.current = requestAnimationFrame(stepFocus);
    }
  }

  const hasMountedRef = useRef(false);

  useEffect(() => {
    setMounted(true);

    return () => {
      setMounted(false);
    };
  }, []);

  // Track the current message continuously, independent of whether the
  // outline is open. This is what makes the trigger dots show the same
  // golden-falloff emphasis around the active message as the user scrolls
  // through the transcript — before they've ever hovered or opened it.
  useLayoutEffect(() => {
    if (!mounted || pointerActiveRef.current) return;

    // First paint snaps (nothing to ease from yet); every subsequent
    // change — i.e. scrolling to a new message — eases through the same
    // spring used for pointer interaction, so it reads as one continuous
    // behavior rather than "static until you touch it."
    setFocusTarget(currentIndexFallback, {
      immediate: !hasMountedRef.current,
    });

    hasMountedRef.current = true;
  }, [mounted, currentIndexFallback]);

  // Keep the open outline scrolled to the active message.
  useEffect(() => {
    if (!open) return;

    itemRefs.current[currentIndexFallback]?.scrollIntoView({
      block: "center",
      behavior: "auto",
    });
  }, [open, currentIndexFallback]);

  useEffect(() => {
    return () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const container = listRef.current;
    if (!container || userMessages.length === 0) return;

    pointerActiveRef.current = true;

    const rect = container.getBoundingClientRect();
    const relativeY = event.clientY - rect.top;
    const rowHeight = rect.height / userMessages.length;
    const continuousIndex = relativeY / rowHeight - 0.5;

    setFocusTarget(continuousIndex);
  }

  function handlePointerLeave() {
    pointerActiveRef.current = false;
    setFocusTarget(currentIndexFallback);
  }

  function handleItemFocus(index: number) {
    // Keyboard navigation: jump straight there, no lag.
    pointerActiveRef.current = true;
    setFocusTarget(index, { immediate: true });
  }

  function handleSelectMessage(messageId: string) {
    const behavior = prefersReducedMotion() ? "auto" : "smooth";

    // Close the outline first, then scroll on the next frame. This avoids the
    // hovercard stealing layout/focus during the same click frame. We still call
    // the MessageScroller API, but keep a DOM fallback so the TOC remains smooth
    // even if the provider's internal item lookup changes.
    setOpen(false);

    requestAnimationFrame(() => {
      const messageElement = messageItemRefs.current.get(messageId);

      if (messageElement) {
        messageElement.scrollIntoView({
          block: "start",
          behavior,
        });

        return;
      }

      scrollToMessage(messageId, {
        align: "start",
        behavior,
      });
    });
  }

  if (!mounted) return null;

  return (
    <div className="fixed right-2 top-1/2 z-[1000] hidden -translate-y-1/2 md:block lg:right-6">
      <HoverCard open={open} onOpenChange={setOpen}>
        <HoverCardTrigger
          render={
            <button
              type="button"
              aria-label="Open transcript outline"
              className="flex w-9 flex-col items-center justify-center gap-1 rounded-md py-2 outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 scale-[2]"
            />
          }
        >
          {userMessages.map((message, index) => {
            const isCurrent = message.id === currentAnchorId;

            return (
              <span
                key={message.id}
                ref={(node) => {
                  dotRefs.current[index] = node;
                }}
                data-current={isCurrent}
                className={cn(
                  "h-0.5 w-[18px] origin-left rounded-full bg-muted-foreground/40 data-[current=true]:bg-foreground",
                  STATE_TRANSITION,
                )}
              />
            );
          })}
        </HoverCardTrigger>

        <HoverCardContent
          align="center"
          side="left"
          sideOffset={8}
          className="no-scrollbar flex max-h-[min(80svh,44rem)] w-[min(24rem,calc(100vw-5rem))] flex-col gap-0 overflow-y-auto border-none bg-transparent p-0 shadow-none ring-0 lg:w-[min(28rem,30vw)]"
        >
          <div
            ref={listRef}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            className="flex flex-col gap-1"
          >
            {userMessages.map((message, index) => {
              const isCurrent = currentAnchorId === message.id;

              return (
                <button
                  key={message.id}
                  ref={(node) => {
                    itemRefs.current[index] = node;
                  }}
                  type="button"
                  aria-current={isCurrent ? "location" : undefined}
                  onFocus={() => handleItemFocus(index)}
                  onClick={() => handleSelectMessage(message.id)}
                  className={cn(
                    "min-h-8 cursor-pointer px-2 py-1 text-left text-base outline-none sm:text-lg",
                    "text-muted-foreground hover:text-foreground focus-visible:text-foreground",
                    "aria-current:text-foreground",
                    STATE_TRANSITION,
                  )}
                >
                  <span
                    className="line-clamp-1 min-w-0 origin-left"
                    style={{ willChange: "transform, opacity" }}
                  >
                    {getTrimmedMessageText(message)}
                  </span>
                </button>
              );
            })}
          </div>
        </HoverCardContent>
      </HoverCard>
    </div>
  );
}

function getTrimmedMessageText(message: UserMessage) {
  const text = getMessageText(message).replace(/\s+/g, " ").trim();

  return text.length > 60 ? `${text.slice(0, 57)}...` : text;
}
