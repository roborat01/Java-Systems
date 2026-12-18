export type Example = {
  id: string;
  title: string;
  description: string;
  files: { filename: string; source: string }[];
  commands: string;
  output: string;
  note: string;
  runIn?: { slug: string; section: string; label: string };
};

export type Lesson = {
  slug: string;
  title: string;
  category: string;
  description: string;
  examples: Example[];
  patternGuide?: {
    mechanics: string;
    use: string;
    tradeoff: string;
    variation: string;
  };
  review?: {
    slug: string;
    section?: string;
    concept: string;
    explanation: string;
  }[];
};
