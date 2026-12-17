import { coreJavaLessons } from './core-java';
import { mavenAndJUnit } from './maven-and-junit';
import { reactAndPlainJava } from './react-and-plain-java';
import { reactAndSpringBoot } from './react-and-spring-boot';
import { runningJava } from './running-java';

export const lessons = [runningJava, ...coreJavaLessons, mavenAndJUnit, reactAndPlainJava, reactAndSpringBoot];

export function lessonPath(slug: string) {
  return `/lessons/${slug}`;
}
