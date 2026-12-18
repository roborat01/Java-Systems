import { bookingAndConcurrency } from './booking-and-concurrency';
import { coreJavaLessons } from './core-java';
import { mavenAndJUnit } from './maven-and-junit';
import { postgresAndProduction } from './postgres-and-production';
import { reactAndPlainJava } from './react-and-plain-java';
import { reactAndSpringBoot } from './react-and-spring-boot';
import { runningJava } from './running-java';
import { springBootAndQuarkus } from './spring-boot-and-quarkus';

export const lessons = [
  runningJava, ...coreJavaLessons, mavenAndJUnit, reactAndPlainJava, reactAndSpringBoot, postgresAndProduction,
  bookingAndConcurrency, springBootAndQuarkus,
];

export function lessonPath(slug: string) {
  return `/lessons/${slug}`;
}
