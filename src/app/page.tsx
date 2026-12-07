import { HomeColumn } from '@/components/site/home/HomeColumn';
import { RoomPreview } from '@/components/site/home/RoomPreview';
import { roomPanels } from '@/room/panels/panels';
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
        roomObjects={pages.roomUi.objects}
      />
      <RoomPreview
        label={pages.room.name}
        alt={pages.room.imageAlt}
        linkLabel={pages.home.roomLink}
        copy={pages.roomUi}
        panels={roomPanels()}
      />
    </div>
  );
}
