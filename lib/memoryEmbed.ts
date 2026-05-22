"use client";

import { supabase } from "@/lib/supabase";

export type MemorySource = {
  id: string;
  title: string;
  description: string | null;
  photo_url: string | null;
  video_url: string | null;
  caption: string | null;
  milestone_date: string | null;
  milestone_type: string | null;
  similarity: number;
};

type SaveMemoryWithEmbeddingInput = {
  memoryId: string;
  title: string;
  description?: string | null;
  caption?: string | null;
  mediaFile?: File | null;
  coupleId: string;
};

type GrokMessageContent =
  | { type: "image_url"; image_url: { url: string } }
  | { type: "text"; text: string };

function getOpenRouterKey() {
  return process.env.NEXT_PUBLIC_OPENROUTER_API_KEY ?? "";
}

function getGrokKey() {
  return process.env.NEXT_PUBLIC_GROK_API_KEY ?? "";
}

function getReferer() {
  return typeof window === "undefined" ? "" : window.location.origin;
}

function getFileExtension(file: File) {
  const extension = file.name.includes(".") ? file.name.split(".").pop() : "";
  if (extension) return extension.toLowerCase();

  return file.type.split("/")[1] || "mp4";
}

function isVideoFile(file: File) {
  return file.type.startsWith("video/");
}

function readFileAsBase64(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error ?? new Error("Unable to read media file."));
    reader.onload = () => {
      const result = String(reader.result ?? "");
      resolve(result.includes(",") ? result.split(",")[1] : result);
    };
    reader.readAsDataURL(file);
  });
}

function waitForEvent(target: EventTarget, eventName: string) {
  return new Promise<void>((resolve, reject) => {
    const cleanup = () => {
      target.removeEventListener(eventName, onSuccess);
      target.removeEventListener("error", onError);
    };
    const onSuccess = () => {
      cleanup();
      resolve();
    };
    const onError = () => {
      cleanup();
      reject(new Error(`Unable to load media ${eventName}.`));
    };

    target.addEventListener(eventName, onSuccess, { once: true });
    target.addEventListener("error", onError, { once: true });
  });
}

async function extractVideoFrameAsBase64(file: File) {
  const video = document.createElement("video");
  const objectUrl = URL.createObjectURL(file);

  try {
    video.muted = true;
    video.playsInline = true;
    video.preload = "metadata";
    video.src = objectUrl;
    video.style.display = "none";
    document.body.appendChild(video);

    await waitForEvent(video, "loadedmetadata");
    video.currentTime = Math.min(0.1, Number.isFinite(video.duration) ? video.duration : 0.1);
    await waitForEvent(video, "seeked");

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 360;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Unable to create canvas context.");

    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
    return dataUrl.includes(",") ? dataUrl.split(",")[1] : dataUrl;
  } finally {
    video.remove();
    URL.revokeObjectURL(objectUrl);
  }
}

async function postGrokChat(body: unknown) {
  const response = await fetch("https://api.x.ai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${getGrokKey()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  return response.json();
}

export async function embedText(text: string): Promise<number[]> {
  const response = await fetch("https://openrouter.ai/api/v1/embeddings", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${getOpenRouterKey()}`,
      "Content-Type": "application/json",
      "HTTP-Referer": getReferer(),
      "X-Title": "Memory RAG",
    },
    body: JSON.stringify({
      input: text,
      model: "openai/text-embedding-3-small",
    }),
  });
  const data = await response.json();
  const embedding = data?.data?.[0]?.embedding;

  if (!Array.isArray(embedding)) {
    throw new Error(JSON.stringify(data));
  }

  return embedding;
}

export async function captionMedia(file: File): Promise<string> {
  try {
    const base64 = isVideoFile(file)
      ? await extractVideoFrameAsBase64(file)
      : await readFileAsBase64(file);
    const mediaType = isVideoFile(file) ? "image/jpeg" : file.type || "image/jpeg";
    const content: GrokMessageContent[] = [
      {
        type: "image_url",
        image_url: { url: `data:${mediaType};base64,${base64}` },
      },
      {
        type: "text",
        text: "Describe this memory photo or video frame in 2-3 sentences. Focus on people, place, mood, and notable details. Used for semantic search.",
      },
    ];
    const data = await postGrokChat({
      max_tokens: 300,
      messages: [{ role: "user", content }],
      model: "grok-2-vision-1212",
    });

    return data?.choices?.[0]?.message?.content ?? "";
  } catch {
    return "";
  }
}

export async function saveMemoryWithEmbedding({
  memoryId,
  title,
  description,
  caption,
  mediaFile,
  coupleId,
}: SaveMemoryWithEmbeddingInput) {
  let videoUrl: string | null | undefined;

  if (mediaFile && isVideoFile(mediaFile)) {
    const { data: existingData, error: existingError } = await supabase
      .from("memory_timeline")
      .select("video_url")
      .eq("id", memoryId)
      .maybeSingle();

    if (existingError) throw existingError;

    const existingMemory = existingData as { video_url?: string | null } | null;
    videoUrl = existingMemory?.video_url ?? null;

    if (!videoUrl) {
      const extension = getFileExtension(mediaFile);
      const mediaPath = `${coupleId}/${memoryId}.${extension}`;
      const { error: uploadError } = await supabase.storage
        .from("memory-videos")
        .upload(mediaPath, mediaFile, {
          cacheControl: "3600",
          contentType: mediaFile.type,
          upsert: true,
        });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from("memory-videos").getPublicUrl(mediaPath);
      videoUrl = data.publicUrl;
    }
  }

  const finalCaption = caption ?? (mediaFile ? await captionMedia(mediaFile) : "");
  const embedInput = [title, description, finalCaption].filter(Boolean).join(". ");
  const embedding = await embedText(embedInput);
  const updatePayload: {
    caption: string;
    embedding: number[];
    video_url?: string | null;
  } = { caption: finalCaption, embedding };

  if (videoUrl !== undefined) {
    updatePayload.video_url = videoUrl;
  }

  const { error: updateError } = await supabase
    .from("memory_timeline")
    .update(updatePayload)
    .eq("id", memoryId);

  if (updateError) throw updateError;
}

export async function queryMemories(
  question: string,
  coupleId: string,
): Promise<{ answer: string; sources: MemorySource[] }> {
  const queryEmbedding = await embedText(question);
  const { data, error } = await supabase.rpc("match_memories", {
    query_embedding: queryEmbedding,
    match_couple_id: coupleId,
    match_count: 5,
  });

  if (error) throw error;

  const sources = (data ?? []) as MemorySource[];
  const context = sources
    .map(
      (memory, index) =>
        `Memory ${index + 1}: "${memory.title}"\nDate: ${
          memory.milestone_date ?? "unknown"
        }\nType: ${memory.milestone_type ?? "general"}\nDescription: ${
          memory.description ?? "none"
        }\nVisual: ${memory.caption ?? "none"}`,
    )
    .join("\n\n");
  const chatData = await postGrokChat({
    max_tokens: 600,
    messages: [
      {
        role: "system",
        content: `You are a warm personal memory assistant for a couple. Answer using only the memories provided. Reference titles and dates. If not in memories, say so kindly.\n\nMEMORIES:\n${context}`,
      },
      { role: "user", content: question },
    ],
    model: "grok-3-mini",
  });

  return {
    answer: chatData?.choices?.[0]?.message?.content ?? "",
    sources,
  };
}
