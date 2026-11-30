"use client";

import { useRoomsFromProjectByStoryId } from "@/hooks/projectHooks";
import { useRoomsFromCompletedProjectItemsByStoryId } from "@/hooks/rapportHooks/rapportHooks";
import { ChevronDown, DoorOpen } from "lucide-react";
import { useState } from "react";
import RapportCurtainItemList from "./RapportCurtainItemlist";

export default function RapportCurtainRoomList({
  storyId,
  projectId,
}: {
  storyId: string;
  projectId: string;
}) {
  const [openId, setOpenId] = useState<string | null>(null);

  const {
    data: rooms,
    isPending,
    error,
  } = useRoomsFromCompletedProjectItemsByStoryId(projectId, storyId);

  if (isPending) {
    return (
      <div className="flex flex-col gap-1">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-11 animate-pulse rounded-lg bg-slate-100" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-500">
        Ruimtes konden niet worden geladen.
      </p>
    );
  }

  if (!rooms?.length) {
    return <p className="px-1 py-2 text-xs text-slate-400">Geen ruimtes met gordijnen.</p>;
  }

  return (
    <ul className="flex flex-col gap-1">
      {rooms.map((room) => (
        <RoomRow
          key={room.room_id}
          projectId={projectId}
          room={room}
          isOpen={openId === room.room_id}
          onToggleOpen={() => setOpenId(openId === room.room_id ? null : room.room_id)}
        />
      ))}
    </ul>
  );
}

interface RoomRowProps {
  room: { room_id: string; room_name: string; item_count: number };
  isOpen: boolean;
  projectId: string;
  onToggleOpen: () => void;
}

function RoomRow({ room, isOpen, onToggleOpen, projectId }: RoomRowProps) {
  return (
    <li
      className={`overflow-hidden rounded-lg border transition-all duration-150 ${
        isOpen
          ? "border-primary/20 bg-white"
          : "border-transparent hover:border-slate-100 hover:bg-slate-50"
      }`}
    >
      <button
        type="button"
        onClick={onToggleOpen}
        aria-expanded={isOpen}
        className={`group flex w-full cursor-pointer items-center gap-2.5 px-2 py-1.5 text-left transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary ${
          isOpen ? "bg-primary/5" : ""
        }`}
      >
        <span
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
            isOpen ? "bg-primary/10" : "bg-slate-100 group-hover:bg-primary/10"
          }`}
        >
          <DoorOpen
            strokeWidth={1.75}
            aria-hidden="true"
            className={`h-4 w-4 transition-colors ${
              isOpen ? "text-primary" : "text-slate-400 group-hover:text-primary"
            }`}
          />
        </span>

        <span
          className={`min-w-0 flex-1 truncate text-sm transition-colors ${
            isOpen
              ? "font-semibold text-primary"
              : "font-medium text-slate-700 group-hover:text-primary"
          }`}
        >
          {room.room_name}
        </span>

        {room.item_count > 0 && (
          <span
            title={`${room.item_count} ${room.item_count === 1 ? "gordijn" : "gordijnen"}`}
            className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
              isOpen ? "bg-primary/10 text-primary" : "bg-slate-100 text-slate-500"
            }`}
          >
            {room.item_count}
          </span>
        )}

        <ChevronDown
          strokeWidth={1.75}
          aria-hidden="true"
          className={`h-4 w-4 shrink-0 transition-all duration-200 ${
            isOpen ? "rotate-180 text-primary" : "text-slate-300 group-hover:text-primary"
          }`}
        />
      </button>

      {isOpen && (
        <div className="border-t border-slate-100 px-2 pt-2 pb-2">
          {/* guide line lines up with the center of the room icon */}
          <div className="ml-4 border-l-2 border-slate-100 pl-3">
            {/* TODO: curtains in this room, e.g. <ProjectCurtainItemList roomId={room.room_id} /> */}
            <RapportCurtainItemList projectId={projectId} roomId={room.room_id} />
          </div>
        </div>
      )}
    </li>
  );
}
