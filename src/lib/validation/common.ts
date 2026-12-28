import { z } from "zod";

export const idSchema = z.uuid();

/** YYYY-MM-DD that exists in the calendar (rejects 2026-02-29). */
export const dateStringSchema = z.iso.date();
