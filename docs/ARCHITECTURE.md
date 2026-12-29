# TechVerse architecture

## Product
A visual lab for technology concepts. Each topic is learned by seeing it, changing it and being tested on it.
One complete module first; the rest of the catalog is listed with definitions and prerequisites and marked "planned".

## Layers (each only depends on the ones above it)
1. `content/`  topics, categories, prerequisites, paths (plain data)
2. `engine/`   pure, tested simulation code (no React)
3. `visuals/`, `ui/`  reusable diagrams, plots, controls, quiz
4. `modules/<topic>/`  one lesson: its sections, labs, challenges
5. `pages/`, `App.tsx`  navigation, library, paths, progress
`store/` holds progress behind a `ProgressRepo` interface.

## Folder structure
    src/
      content/catalog.ts     topics and paths
      content/text/*.txt     lessons (format parsed by content/lessons.ts)
      engine/                network, descent and simulator logic
      visuals/  ui/          diagrams, plots, controls
      labs/                  simulators and their topic mapping
      modules/               generic TopicLesson and the Neural networks lesson
      pages/  store/
    server/                  optional Fastify + SQLite progress API
    tests/

## Homepage
Hero and search, "start / continue" card, interactive visualizations, category cards,
beginner paths, recently explored. Dark navy with blue, violet and cyan accents; mobile first.

## Lesson structure
Understand, Visualize, Internals, Workflow, Lab, Real world, Code, Compare, Check, Project.

## Adding a topic
Add a line in `catalog.ts` and a block in `content/text/`. To give it a simulator, list its id in `labs/index.tsx`.

## Not included
Monaco editor (the code playground uses a plain text box), accounts, and real models behind the RAG and agent labs, which are labelled simulations.
Animation is CSS and SVG; charts are hand-written SVG.
