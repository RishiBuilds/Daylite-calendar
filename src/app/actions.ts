"use server";

import { writeClient } from "@/sanity/lib/writeClient";
import { revalidatePath } from "next/cache";
import type { EventFormData } from "@/types";

export async function createEvent(data: EventFormData) {
  try {
    const doc = {
      _type: "event" as const,
      title: data.title,
      date: data.date,
      startTime: data.startTime || undefined,
      endTime: data.endTime || undefined,
      description: data.description || undefined,
      color: data.color || "sky",
    };

    await writeClient.create(doc);
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    console.error("Failed to create event:", error);
    return { success: false, error: "Failed to create event" };
  }
}

export async function updateEvent(id: string, data: EventFormData) {
  try {
    await writeClient
      .patch(id)
      .set({
        title: data.title,
        date: data.date,
        startTime: data.startTime || undefined,
        endTime: data.endTime || undefined,
        description: data.description || undefined,
        color: data.color || "sky",
      })
      .commit();

    revalidatePath("/");
    return { success: true };
  } catch (error) {
    console.error("Failed to update event:", error);
    return { success: false, error: "Failed to update event" };
  }
}

export async function deleteEvent(id: string) {
  try {
    await writeClient.delete(id);
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    console.error("Failed to delete event:", error);
    return { success: false, error: "Failed to delete event" };
  }
}
