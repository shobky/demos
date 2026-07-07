import { createChat } from "@/lib/ai";

export const chat = createChat()
  .user("How do I make it look less like a generic chat app?", {
    id: "vis-product-feel",
  })
  .assistant(
    "Make it feel like a workspace, not a messenger. Use document-like reading width, persistent landmarks, quiet controls, and strong content hierarchy. The chat should feel useful during long work sessions, not just pleasant for quick replies."
  )

  .user("What is the biggest design trap here?", {
    id: "vis-design-trap",
  })
  .assistant(
    "The biggest trap is over-componentizing the interface visually. shadcn makes it easy to add cards, borders, badges, shadows, and menus everywhere. But the best version of this UI will probably be calmer than that."
  )

  .user("Give me the final design direction.", {
    id: "vis-final-direction",
  })
  .assistant(
    "Build the chat like a readable conversation document. Keep user messages compact, assistant messages calm and typographic, and the TOC focused on landmarks. Let spacing, alignment, and typography do most of the work. Use shadcn components as infrastructure, not decoration."
  )

  .user("Now continue the conversation with more realistic follow-ups.", {
    id: "vis-continue",
  })
  .assistant(
    "The next useful step is to test the UI against uncomfortable content: long code blocks, repeated short messages, empty answers, errors, and dense markdown. A beautiful chat layout that only works for polished assistant replies is not production-ready."
  )

  .user("What should the empty state say?", {
    id: "vis-empty-state",
  })
  .assistant(
    "Use a short empty state that explains what the interface is good at. For example: “Ask a question, review a thread, or generate a structured plan.” Then show two or three starter prompts. Avoid a huge marketing panel."
  )

  .user("Should the input be sticky?", {
    id: "vis-input",
  })
  .assistant(
    "Yes, but make it feel anchored rather than floating randomly. A sticky composer at the bottom works well if the message thread has enough bottom padding and the composer does not cover the final message."
  )

  .user("How do I handle very short replies?", {
    id: "vis-short-replies",
  })
  .assistant(
    "Short replies need less vertical ceremony. Do not force every assistant message into the same large structure. A one-line assistant answer should still align with the thread, but it does not need heavy spacing or visible actions."
  )

  .user("What about timestamps?", {
    id: "vis-timestamps",
  })
  .assistant(
    "Timestamps should be available but quiet. Show them in muted text, maybe on hover or inside message metadata. Constant timestamps after every message make the interface feel like logs instead of a working surface."
  )

  .user("Should the TOC update while scrolling?", {
    id: "vis-scrollspy",
  })
  .assistant(
    "Yes. The TOC becomes much more useful when it reflects the visible section. Use intersection observers and update the active landmark as the user scrolls. Do not update it too aggressively or it will flicker between nearby sections."
  )

  .user("How should I handle nested replies or branches?", {
    id: "vis-branches",
  })
  .assistant(
    "Do not add branching too early. It complicates the mental model. First make a linear thread excellent. Later, branches can appear as alternate answer versions, collapsible forks, or linked checkpoints."
  )

  .user("Can the TOC include generated artifacts?", {
    id: "vis-artifacts",
  })
  .assistant(
    "Yes. Generated artifacts are some of the best TOC items. If the assistant creates a table, plan, UI preview, code block, or checklist, the TOC should make it easy to jump back to that artifact."
  )

  .user("What should the sidebar width be?", {
    id: "vis-sidebar-width",
  })
  .assistant(
    "Start around 220 to 280 pixels. Wider than that and it begins to feel like primary navigation. Narrower than that and labels will truncate too aggressively. The sidebar should support reading, not compete with it."
  )

  .user("How do I make the current section title useful?", {
    id: "vis-current-section",
  })
  .assistant(
    "Show the current section as a small sticky label near the top of the thread or inside the TOC. It helps users stay oriented during long scroll sessions. Keep it muted unless the user is actively navigating."
  )

  .user("Should I animate section changes?", {
    id: "vis-animation",
  })
  .assistant(
    "Use animation lightly. Smooth scrolling to sections is useful. A subtle active-state transition is fine. Avoid elaborate movement in the message thread because it can distract from reading."
  )

  .user("What about errors?", {
    id: "vis-errors",
  })
  .assistant(
    "Error messages should be visually distinct but not dramatic. Use a small alert treatment with a retry action. The error should explain what failed: model response, network request, tool call, or rendering."
  )

  .user("Give me an example error message.", {
    id: "vis-error-example",
  })
  .assistant(
    "Example:\n\n“Response interrupted. Your message was saved, but the assistant failed to finish generating. Retry from this point.”\n\nThat is better than a generic “Something went wrong” because it tells the user what is safe and what to do next."
  )

  .user("How do I keep the layout from feeling cramped?", {
    id: "vis-cramped",
  })
  .assistant(
    "Give the main thread breathing room. Use a max width for readable content, but do not center everything too tightly. The page should feel like a workspace with a primary reading column and a secondary navigation column."
  )

  .user("What should I test with this dummy data?", {
    id: "vis-test-list",
  })
  .assistant(
    "Test these things:\n\n- Long scroll performance\n- TOC active state\n- Keyboard navigation\n- Markdown rendering\n- Code overflow\n- Mobile collapse\n- Empty state\n- Error state\n- Message actions\n- Very short messages\n- Very long messages"
  )

  .user("Should the TOC have icons?", {
    id: "vis-toc-icons",
  })
  .assistant(
    "Only if the icons carry meaning. For example, a code icon for code, a warning icon for errors, or a checklist icon for action items. Decorative icons beside every item will make the TOC harder to scan."
  )

  .user("What about search inside the chat?", {
    id: "vis-search",
  })
  .assistant(
    "Search is useful, but it solves a different problem than the TOC. TOC helps users navigate structure. Search helps users find exact words. Do not merge them too early; they have different interaction patterns."
  )
