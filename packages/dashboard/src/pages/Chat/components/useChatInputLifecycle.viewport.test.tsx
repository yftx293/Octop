import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createRef } from "react";
import type { TFunction } from "i18next";
import { useChatInputLifecycle } from "./useChatInputLifecycle";

describe("chat composer viewport correction", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it.each([
    { mode: "classic mobile browser", grouped: true, pwa: false },
    { mode: "project mobile browser", grouped: false, pwa: false },
    { mode: "classic installed PWA", grouped: true, pwa: true },
  ])("corrects the viewport only once in $mode", async ({ grouped, pwa }) => {
    const viewport = Object.assign(new EventTarget(), {
      height: 500,
      offsetTop: 0,
    });
    vi.stubGlobal("visualViewport", viewport);
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: query.includes("767px") || (pwa && query.includes("standalone")),
      media: query,
      addEventListener() {},
      removeEventListener() {},
    }));
    const group = document.createElement("div");
    const usage = document.createElement("div");
    const input = document.createElement("div");
    group.append(usage, input);
    const rect = new DOMRect(0, 700, 390, 144);
    vi.spyOn(group, "getBoundingClientRect").mockReturnValue(rect);
    vi.spyOn(input, "getBoundingClientRect").mockReturnValue(rect);
    const params = {
      ref: null,
      viewportRef: grouped ? { current: group } : undefined,
      shellRef: { current: input },
      textareaRef: createRef<HTMLTextAreaElement>(),
      userHasEditedRef: { current: false },
      ignoreInitialTextRef: { current: null },
      prevInitialTextRef: { current: "" },
      isMobile: true,
      initialText: "",
      text: "",
      setText: vi.fn(),
      attachments: [],
      clearAttachments: vi.fn(),
      restoreAttachments: vi.fn(),
      t: ((key: string) => key) as TFunction,
    };
    const { unmount } = renderHook(() => useChatInputLifecycle(params));

    const target = grouped ? group : input;
    const other = grouped ? input : group;
    if (pwa) {
      // PWA uses the existing keyboard-offset padding, not translation.
      await act(async () => {
        await new Promise<void>((resolve) =>
          requestAnimationFrame(() => resolve()),
        );
      });
      expect(target.style.translate).toBe("");
    } else {
      await waitFor(() => expect(target.style.translate).toBe("0 -344px"));
    }
    expect(other.style.translate).toBe("");

    act(() => {
      viewport.height = 844;
      viewport.dispatchEvent(new Event("resize"));
    });
    await waitFor(() => expect(target.style.translate).toBe(""));
    expect(other.style.translate).toBe("");
    unmount();
  });
});
