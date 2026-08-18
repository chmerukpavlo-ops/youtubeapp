"use client";

import { useParams } from "next/navigation";
import { EditorPage } from "@/components/editor/EditorPage";

export default function ProjectEditorRoute() {
  const params = useParams<{ id: string }>();
  return <EditorPage projectId={params.id} />;
}
