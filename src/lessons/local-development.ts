import type { Lesson } from './types';

export const localDevelopment: Lesson = {
  slug: 'local-development',
  title: 'Local Java and PostgreSQL setup',
  category: 'Backend development',
  description: 'Run the sample apps from a terminal or VS Code, and set up PostgreSQL for the lessons that need a database.',
  examples: [
    {
      id: 'check-toolchain',
      title: 'Check your Java toolchain',
      description: 'Check that your terminal can find Java and Maven, and that Maven is using the same JDK version.',
      files: [],
      commands: 'java -version\nmvn -version',
      output: 'openjdk version "21..."\nApache Maven 3.9...\nJava version: 21...',
      note: 'Your patch versions may differ. If Maven reports an older Java version, point JAVA_HOME at your JDK and open a new terminal.',
    },
    {
      id: 'check-database',
      title: 'Check the app’s database connection',
      description: 'Connect with the task app’s database account. Use the password you chose for the tasks role. In the VS Code PostgreSQL extension or pgAdmin, connect with the same settings and run the SQL shown below.',
      files: [{ filename: 'SQL', source: 'SELECT current_database(), current_user;' }],
      commands: 'psql -h localhost -p 5432 -U tasks -d tasks -W -c "SELECT current_database(), current_user;"',
      output: ' current_database | current_user\n------------------+--------------\n tasks            | tasks',
      note: 'For the booking lab, replace both occurrences of tasks with booking. If the connection is refused, check that PostgreSQL is running and listening on the expected port. If authentication fails, check the role and password.',
    },
  ],
};
