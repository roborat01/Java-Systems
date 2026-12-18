import type { Example } from './types';

export function javaExample(
  id: string,
  title: string,
  description: string,
  file: Example['files'][number],
  output: string,
  note: string,
): Example {
  const className = file.filename.replace(/\.java$/, '');
  return {
    id,
    title,
    description,
    files: [file],
    commands: `javac ${file.filename}\njava ${className}`,
    output,
    note,
  };
}
