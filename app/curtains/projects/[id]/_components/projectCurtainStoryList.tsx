import { ChevronDown, Layers } from "lucide-react";
import { useState } from "react";
import ProjectCurtainRoomList from "./projectCurtainRoomList";
import { Story } from "@/types/types";

export default function ProjectCurtainStoryList({
  stories,
  projectId,
}: {
  stories: Story[];
  projectId: string;
}) {
  const visible = (stories ?? []).filter((s) => s.room_count > 0);

  if (visible.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 px-6 py-8 text-center">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100">
          <Layers strokeWidth={1.75} className="h-4 w-4 text-slate-400" aria-hidden="true" />
        </span>
        <p className="mt-3 text-sm font-semibold text-slate-800">Geen verdiepingen</p>
        <p className="mt-0.5 text-xs text-muted">Er zijn nog geen ruimtes in dit project.</p>
      </div>
    );
  }

  return (
    <ul className="flex flex-col gap-1.5">
      {visible.map((story) => (
        <ProjectStoryListItem projectId={projectId} key={story.story_id} story={story} />
      ))}
    </ul>
  );
}

function ProjectStoryListItem({ story, projectId }: { story: Story; projectId: string }) {
  const [open, setOpen] = useState(false);

  return (
    <li
      className={`overflow-hidden rounded-xl border bg-white transition-all duration-150 ${
        open ? "border-primary/20" : "border-slate-100 hover:border-primary/20"
      }`}
    >
      <button
        type="button"
        onClick={() => setOpen((val) => !val)}
        aria-expanded={open}
        className={`group flex w-full cursor-pointer items-center gap-3 px-3 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary ${
          open ? "bg-primary/5" : "hover:bg-primary/5"
        }`}
      >
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${
            open ? "bg-primary/10" : "bg-slate-100 group-hover:bg-primary/10"
          }`}
        >
          <Layers
            strokeWidth={1.75}
            aria-hidden="true"
            className={`h-5 w-5 transition-colors ${
              open ? "text-primary" : "text-slate-400 group-hover:text-primary"
            }`}
          />
        </span>

        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span
            className={`truncate text-sm font-semibold transition-colors ${
              open ? "text-primary" : "text-slate-800 group-hover:text-primary"
            }`}
          >
            {story.story_name}
          </span>
          <span className="text-xs text-muted tabular-nums">
            {story.room_count} {story.room_count === 1 ? "ruimte" : "ruimtes"}
          </span>
        </span>

        <ChevronDown
          strokeWidth={1.75}
          aria-hidden="true"
          className={`h-4 w-4 shrink-0 transition-all duration-200 ${
            open ? "rotate-180 text-primary" : "text-slate-300 group-hover:text-primary"
          }`}
        />
      </button>

      {open && (
        <div className="border-t border-slate-100 px-3 pt-2.5 pb-3">
          {/* guide line lines up with the center of the floor icon */}
          <div className="ml-5 border-l-2 border-slate-100 pl-4">
            <ProjectCurtainRoomList projectId={projectId} storyId={story.story_id} />
          </div>
        </div>
      )}
    </li>
  );
}
