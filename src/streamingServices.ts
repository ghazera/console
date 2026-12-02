export const streamingServices = [
  { id: "twitch", title: "Twitch", caption: "Chaînes en direct" },
  { id: "netflix", title: "Netflix", caption: "Films et séries" },
  { id: "disney", title: "Disney+", caption: "Films et séries" },
  { id: "prime", title: "Prime Video", caption: "Films et séries" },
] as const;
export type StreamingService = (typeof streamingServices)[number];
