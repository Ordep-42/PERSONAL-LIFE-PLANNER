/**
 * Ponto de entrada do pacote @planner/shared.
 *
 * - schemas: o formato de cada dado (Zod) e os tipos TypeScript tirados deles.
 * - mocks: os dados de exemplo da Fase 1 ficam em `@planner/shared/mocks/<nome>`
 *   (não são reexportados aqui para não misturar exemplo com regra).
 */
export * from "./schemas/activity";
export * from "./schemas/annotation";
export * from "./schemas/assessment";
export * from "./schemas/course";
export * from "./schemas/document";
export * from "./schemas/event";
export * from "./schemas/focus";
export * from "./schemas/goal";
export * from "./schemas/habit";
export * from "./schemas/member";
export * from "./schemas/note";
export * from "./schemas/project";
export * from "./schemas/quiz";
export * from "./schemas/routine";
export * from "./schemas/task";
export * from "./schemas/workspace";
