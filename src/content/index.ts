import 'server-only';

export {
  getAbout,
  getFeaturedProjects,
  getMusic,
  getNow,
  getPages,
  getProject,
  getProjects,
  getRide,
  getRides,
  getResumeHref,
  getSite,
  getTerminalCopy,
} from './loaders';
export type { LifeCopy, WorkCopy } from './schemas';
export type {
  About,
  AccentTitle,
  MusicEntry,
  Now,
  Pages,
  Project,
  Outing,
  Ride,
  Trip,
  Site,
  TerminalCopy,
} from './loaders';
