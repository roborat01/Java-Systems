import { bookingAndConcurrency } from './booking-and-concurrency';
import { httpContracts, reliableWork, transactions } from './backend-concepts';
import { backendPatterns } from './backend-patterns';
import { behavioralCollaboration, behavioralDecisions } from './behavioral-patterns';
import { coreJavaLessons, objectOrientedLessons } from './core-java';
import { creationalPatterns, structuralPatterns } from './creational-and-structural-patterns';
import { databaseRelationshipsAndJpa } from './database-relationships-and-jpa';
import { dependencyInjection, factoryMethodPattern, factoryPattern, singletonPattern } from './design-patterns';
import { inventoryAndPlainJava } from './inventory-and-plain-java';
import { inventoryAndQuarkus } from './inventory-and-quarkus';
import { inventoryAndSpringBoot } from './inventory-and-spring-boot';
import { inventoryWithMockData } from './inventory-with-mock-data';
import { javaAnnotations } from './java-annotations';
import { debuggingJava, equalityAndHashing, genericsAndStreams, optionalAndMissingValues, packagesAndAccess } from './java-workshop';
import { librariesAndDependencies } from './libraries-and-dependencies';
import { localDevelopment } from './local-development';
import { mavenAndJUnit } from './maven-and-junit';
import { patternsAcrossLanguages } from './patterns-across-languages';
import { patternGuides } from './pattern-guides';
import { jpaFetching, jpaLifecycle, sqlJoins } from './persistence-workshop';
import { postgresAndProduction } from './postgres-and-production';
import { reactAndPlainJava } from './react-and-plain-java';
import { reactAndQuarkus } from './react-and-quarkus';
import { reactAndSpringBoot } from './react-and-spring-boot';
import { runningJava } from './running-java';
import { springBootAndQuarkus } from './spring-boot-and-quarkus';
import type { Lesson } from './types';

export type LessonGroup = { id: string; title: string; items: (Lesson | LessonGroup)[] };

const patternReviews: Record<string, Lesson['review']> = {
  'abstract-factory': [
    { slug: 'factory-method', concept: 'Factory Method', explanation: 'Compare a family of related products with a workflow that asks a subclass to supply one product.' },
  ],
  adapter: [
    { slug: 'patterns-across-languages', section: 'compare-adapters', concept: 'Adapter in TypeScript and Java', explanation: 'Adapt the same legacy task reader in both languages.' },
  ],
  facade: [
    { slug: 'booking-and-concurrency', section: 'booking-setup', concept: 'Booking modules and transactions', explanation: 'Trace how the lab persists a booking and its confirmation request together.' },
  ],
  command: [
    { slug: 'retries-and-background-jobs', section: 'transactional-outbox', concept: 'Jobs that survive process restarts', explanation: 'See how the booking lab persists queued work.' },
  ],
  strategy: [
    { slug: 'patterns-across-languages', section: 'compare-strategies', concept: 'Strategy in TypeScript and Java', explanation: 'Compare a Java Comparator with a TypeScript function type.' },
  ],
  'template-method': [
    { slug: 'factory-method', concept: 'Factory Method', explanation: 'Explore a similar subclass hook for choosing what a workflow creates.' },
  ],
};

function patternPages(family: Pick<Lesson, 'examples'>, category: string): Lesson[] {
  return family.examples.map(example => {
    const guide = patternGuides[example.id];
    return {
      slug: example.id,
      title: example.title,
      category,
      description: guide.summary ?? example.description,
      patternGuide: guide,
      review: patternReviews[example.id],
      examples: [{ ...example, title: 'Java example' }],
    };
  });
}

export const lessonGroups: LessonGroup[] = [
  {
    id: 'foundations',
    title: 'Java Foundations',
    items: [runningJava, ...coreJavaLessons, packagesAndAccess, debuggingJava, optionalAndMissingValues, genericsAndStreams, javaAnnotations],
  },
  { id: 'oop', title: 'Object-Oriented Java', items: [...objectOrientedLessons, equalityAndHashing] },
  {
    id: 'patterns',
    title: 'Design Patterns',
    items: [
      patternsAcrossLanguages,
      {
        id: 'patterns-creational',
        title: 'Creational patterns',
        items: [factoryPattern, factoryMethodPattern, ...patternPages(creationalPatterns, 'Creational patterns'), singletonPattern],
      },
      {
        id: 'patterns-structural',
        title: 'Structural patterns',
        items: patternPages(structuralPatterns, 'Structural patterns'),
      },
      {
        id: 'patterns-behavioral',
        title: 'Behavioral patterns',
        items: [
          ...patternPages(behavioralDecisions, 'Behavioral patterns'),
          ...patternPages(behavioralCollaboration, 'Behavioral patterns'),
        ],
      },
      dependencyInjection,
      backendPatterns,
    ],
  },
  { id: 'backend', title: 'Backend Essentials', items: [mavenAndJUnit, librariesAndDependencies, localDevelopment, httpContracts, databaseRelationshipsAndJpa, sqlJoins] },
  {
    id: 'apps',
    title: 'Sample Apps',
    items: [reactAndPlainJava, reactAndSpringBoot, reactAndQuarkus, postgresAndProduction, bookingAndConcurrency, inventoryWithMockData, inventoryAndPlainJava, inventoryAndSpringBoot, inventoryAndQuarkus],
  },
  { id: 'comparisons', title: 'Framework Comparisons', items: [springBootAndQuarkus] },
  {
    id: 'advanced',
    title: 'Advanced Topics',
    items: [
      { id: 'advanced-persistence', title: 'Persistence and performance', items: [jpaFetching, jpaLifecycle] },
      { id: 'advanced-reliability', title: 'Concurrency and reliability', items: [transactions, reliableWork] },
    ],
  },
];

export function groupLessons(group: LessonGroup): Lesson[] {
  return group.items.flatMap(item => 'items' in item ? groupLessons(item) : [item]);
}

export const lessons = lessonGroups.flatMap(groupLessons);

export function lessonPath(slug: string, section?: string) {
  return `/lessons/${slug}${section ? `#${section}` : ''}`;
}

const formerPatternPages = [creationalPatterns, structuralPatterns, behavioralDecisions, behavioralCollaboration];

export function movedPatternPath(pathname: string, hash: string) {
  const section = hash.slice(1);
  if (pathname === lessonPath('factory-pattern') && section === 'factory-method') {
    return lessonPath('factory-method', section);
  }
  if (pathname === lessonPath('dependency-injection-and-singleton')) {
    const slug = section === 'singleton-scope' ? 'singleton' : 'dependency-injection';
    return lessonPath(slug, section || undefined);
  }
  const formerPage = formerPatternPages.find(page => pathname === lessonPath(page.slug));
  if (!formerPage) return;

  const example = formerPage.examples.find(({ id }) => id === section);
  return example
    ? lessonPath(example.id, example.id)
    : lessonPath(formerPage.examples[0].id);
}
