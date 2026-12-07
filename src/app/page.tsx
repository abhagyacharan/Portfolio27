import { HomeColumn } from '@/components/site/home/HomeColumn';
import { RoomPreview } from '@/components/site/home/RoomPreview';
import { getFeaturedProjects, getNow, getPages, getResumeHref, getSite } from '@/content';

export default function Home() {
  const pages = getPages();
  return (
    <div className="desk:grid desk:h-screen desk:grid-cols-[minmax(380px,500px)_1fr]">
      <HomeColumn
        site={getSite()}
        home={pages.home}
        ui={pages.ui}
        resumeHref={getResumeHref()}
        status={getNow().status}
        projects={getFeaturedProjects()}
      />
      <RoomPreview
        label={pages.room.name}
        alt={pages.room.imageAlt}
        tag={pages.home.roomTag}
        linkLabel={pages.home.roomLink}
      />
    </div>
  );
}
