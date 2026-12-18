import { bookingAndConcurrency } from './booking-and-concurrency';
import { httpContracts, reliableWork, transactions } from './backend-concepts';
import { backendPatterns } from './backend-patterns';
import { behavioralCollaboration, behavioralDecisions } from './behavioral-patterns';
import { coreJavaLessons, objectOrientedLessons } from './core-java';
import { creationalPatterns, structuralPatterns } from './creational-and-structural-patterns';
import { dependencyInjection, factoryPattern } from './design-patterns';
import { librariesAndDependencies } from './libraries-and-dependencies';
import { localDevelopment } from './local-development';
import { mavenAndJUnit } from './maven-and-junit';
import { patternsAcrossLanguages } from './patterns-across-languages';
import { postgresAndProduction } from './postgres-and-production';
import { reactAndPlainJava } from './react-and-plain-java';
import { reactAndQuarkus } from './react-and-quarkus';
import { reactAndSpringBoot } from './react-and-spring-boot';
import { runningJava } from './running-java';
import { springBootAndQuarkus } from './spring-boot-and-quarkus';

export const lessonGroups = [
  { id: 'foundations', title: 'Java Foundations', lessons: [runningJava, ...coreJavaLessons] },
  { id: 'oop', title: 'Object-Oriented Java', lessons: objectOrientedLessons },
  {
    id: 'patterns',
    title: 'Design Patterns',
    lessons: [patternsAcrossLanguages, factoryPattern, dependencyInjection, creationalPatterns, structuralPatterns, behavioralDecisions, behavioralCollaboration, backendPatterns],
  },
  { id: 'backend', title: 'Backend Essentials', lessons: [mavenAndJUnit, librariesAndDependencies, localDevelopment, httpContracts] },
  { id: 'advanced', title: 'Advanced Backend', lessons: [transactions, reliableWork] },
  {
    id: 'apps',
    title: 'Sample Apps',
    lessons: [reactAndPlainJava, reactAndSpringBoot, reactAndQuarkus, postgresAndProduction, bookingAndConcurrency],
  },
  { id: 'comparisons', title: 'Framework Comparisons', lessons: [springBootAndQuarkus] },
];

export const lessons = lessonGroups.flatMap((group) => group.lessons);

export function lessonPath(slug: string, section?: string) {
  return `/lessons/${slug}${section ? `#${section}` : ''}`;
}
