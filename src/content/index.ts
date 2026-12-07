import 'server-only';

export {
  getAbout,
  getFeaturedProjects,
  getMusic,
  getNow,
  getPages,
  getProject,
  getProjects,
  getResumeHref,
  getSite,
} from './loaders';
export type { About, AccentTitle, MusicEntry, Now, Pages, Project, Site } from './loaders';
