# Java Systems

A Java lesson app for frontend developers. The first lesson covers installing a JDK, compiling code, running a class, and passing command-line arguments.

## Run the site locally

Use Node.js 22.12 or newer in the Node 22 release line, or Node.js 24 or newer.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. The lesson is available at `/lessons/running-java`.

To check the production build, run `npm run build` and then `npm run preview`.

## Run the Java examples

Install a JDK, version 21 or newer. Open a terminal in `src/lessons/examples` and run these commands.

```sh
javac HelloWorld.java
java HelloWorld
javac Greet.java
java Greet Maya
```

The programs print `Hello, Java!` and `Hello, Maya!`, respectively. The site imports these same source files for its code samples.

## Deploy to Vercel

1. Commit and push the project to the remote repository.
2. Import the repository in Vercel. Use the repository root and the Vite framework preset. The build command is `npm run build` and the output directory is `dist`.
3. After deployment, open `/lessons/running-java` directly and refresh to verify that the deep link works.

The site needs no environment variables. See the [Vite on Vercel guide](https://vercel.com/docs/frameworks/frontend/vite) for deployment and routing details.

The [roadmap](PLAN.md) tracks the course phases and their completion criteria.
