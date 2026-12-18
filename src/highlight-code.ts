import { createHighlighterCoreSync } from '@shikijs/core';
import { createJavaScriptRegexEngine } from '@shikijs/engine-javascript';
import ini from '@shikijs/langs/ini';
import java from '@shikijs/langs/java';
import json from '@shikijs/langs/json';
import powershell from '@shikijs/langs/powershell';
import shellscript from '@shikijs/langs/shellscript';
import sql from '@shikijs/langs/sql';
import typescript from '@shikijs/langs/typescript';
import xml from '@shikijs/langs/xml';
import darkPlus from '@shikijs/themes/dark-plus';

const highlighter = createHighlighterCoreSync({
  engine: createJavaScriptRegexEngine(),
  langs: [java, json, sql, ini, shellscript, powershell, typescript, xml],
  themes: [darkPlus],
});

const languages = new Map([
  ['java', 'java'],
  ['json', 'json'],
  ['sql', 'sql'],
  ['ts', 'typescript'],
  ['xml', 'xml'],
  ['properties', 'ini'],
  ['.env.local', 'ini'],
  ['terminal', 'shellscript'],
  ['bash', 'shellscript'],
  ['powershell 7', 'powershell'],
]);

export function highlightCode(source: string, label: string, language?: string) {
  const name = label.toLowerCase();
  const lang = language ?? languages.get(name) ?? languages.get(name.split('.').at(-1) ?? '');
  return lang ? highlighter.codeToTokens(source, { lang, theme: 'dark-plus' }).tokens : null;
}
