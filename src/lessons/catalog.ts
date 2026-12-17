import { coreJavaLessons } from './core-java';
import { mavenAndJUnit } from './maven-and-junit';
import { runningJava } from './running-java';

export const lessons = [runningJava, ...coreJavaLessons, mavenAndJUnit];

export function lessonPath(slug: string) {
  return `/lessons/${slug}`;
}
