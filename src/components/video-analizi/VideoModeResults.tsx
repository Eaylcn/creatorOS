"use client";

import { TitleSuggestions } from "./TitleSuggestions";
import { ThumbnailConcepts } from "./ThumbnailConcepts";
import { DescriptionSection } from "./DescriptionSection";
import { TagsSection } from "./TagsSection";
import type { VideoAnalysisResponse } from "@/lib/types";

interface VideoModeResultsProps {
  data: VideoAnalysisResponse;
}

export function VideoModeResults({ data }: VideoModeResultsProps) {
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Title Suggestions */}
        <div className="lg:col-span-7">
          <TitleSuggestions titles={data.titles} />
        </div>
        {/* Thumbnail Concepts */}
        <div className="lg:col-span-5">
          <ThumbnailConcepts concepts={data.thumbnails} />
        </div>
        {/* Description */}
        <div className="lg:col-span-12">
          <DescriptionSection descriptions={data.descriptions} />
        </div>
        {/* Tags */}
        <div className="lg:col-span-12">
          <TagsSection tags={data.tags} />
        </div>
      </div>
    </div>
  );
}
