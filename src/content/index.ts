import 'server-only';

export { getDemos, type Demos } from './demos';
export {
  getFeaturedProjects,
  getMusic,
  getPages,
  getProject,
  getProjects,
  getRide,
  getRides,
  getResumeHref,
  getSite,
} from './loaders';
export type { LifeCopy, WorkCopy } from './schemas';
export type { AccentTitle, MusicEntry, Pages, Project, Outing, Ride, Trip, Site } from './loaders';
