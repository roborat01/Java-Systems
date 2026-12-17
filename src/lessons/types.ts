export type Example = {
  id: string;
  title: string;
  description: string;
  files: { filename: string; source: string }[];
  commands: string;
  output: string;
  note: string;
};

export type Lesson = {
  slug: string;
  title: string;
  category: string;
  description: string;
  examples: Example[];
};
