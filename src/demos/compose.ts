/** The abev.ai demo: one post, six shapes, one calendar. The week is invented and has no dates. */
export const networks = [
  { id: "facebook", name: "Facebook", day: "Wed", time: "09:00" },
  { id: "instagram", name: "Instagram", day: "Mon", time: "12:00" },
  { id: "linkedin", name: "LinkedIn", day: "Fri", time: "10:00" },
  { id: "tiktok", name: "TikTok", day: "Tue", time: "18:00" },
  { id: "pinterest", name: "Pinterest", day: "Thu", time: "15:00" },
  { id: "threads", name: "Threads", day: "Sat", time: "11:00" },
] as const;
export const week = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => networks.find((n) => n.day === day)!);

export const LIMIT = 120;

export type Compose = { text: string; scheduled: boolean };
export type ComposeAction = { type: "write"; text: string } | { type: "schedule" } | { type: "takeBack" };

export const newCompose: Compose = { text: "Fresh sourdough every morning.", scheduled: false };

/** Cuts by what a reader sees as one character, so an emoji is never split. */
export function cut(text: string, max: number) {
  // Firefox before 125 has no Segmenter. Whole code points are the next best thing there.
  const seen = "Segmenter" in Intl ? [...new Intl.Segmenter("en").segment(text)].map((c) => c.segment) : [...text];
  return seen.length <= max ? text : seen.slice(0, max).join("");
}

/** The first sentence, short enough to sit on the picture. */
export function headline(text: string) {
  const first = text.trim().split(/(?<=[.!?])\s|\n/)[0];
  const short = cut(first, 40);
  return short === first ? first : `${short.trimEnd()}...`;
}

export function compose(s: Compose, a: ComposeAction): Compose {
  switch (a.type) {
    // The calendar shows the same text, so a scheduled post changes everywhere at once. An empty post leaves it.
    case "write": {
      const text = cut(a.text, LIMIT);
      return { text, scheduled: s.scheduled && text.trim() !== "" };
    }
    case "schedule":
      return s.text.trim() ? { ...s, scheduled: true } : s;
    case "takeBack":
      return { ...s, scheduled: false };
  }
}
