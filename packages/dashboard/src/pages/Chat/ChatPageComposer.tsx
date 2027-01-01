import type { RefObject } from "react";
import { ClassicChatPageComposer } from "./ClassicChatPageComposer";
import { ProjectChatPageComposer } from "./ProjectChatPageComposer";
import type { ChatPageViewProps } from "./ChatPageView";

export { ClassicChatPageComposer } from "./ClassicChatPageComposer";
export { ProjectChatPageComposer } from "./ProjectChatPageComposer";

export function ChatPageComposer({
  outer,
  viewportRef,
}: {
  outer: ChatPageViewProps;
  viewportRef?: RefObject<HTMLElement | null>;
}) {
  return outer.isProjectLayout ? (
    <ProjectChatPageComposer outer={outer} />
  ) : (
    <ClassicChatPageComposer outer={outer} viewportRef={viewportRef} />
  );
}
