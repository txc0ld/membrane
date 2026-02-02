/**
 * Messages Router
 *
 * tRPC router for message operations and agent invocations.
 *
 * @module @membrane/api
 */

import { and, desc, eq } from 'drizzle-orm';
import { z } from 'zod';

import { messages, threads } from '@membrane/db';

import { protectedProcedure, router } from '../trpc.js';

const messageContentSchema = z
  .object({
    type: z.enum(['text', 'image', 'file', 'code', 'structured']),
    text: z.string().optional(),
    imageUrl: z.string().url().optional(),
    fileUrl: z.string().url().optional(),
    mimeType: z.string().optional(),
    language: z.string().optional(),
    data: z.record(z.unknown()).optional(),
  })
  .refine(
    (data) => data.text !== undefined || data.imageUrl !== undefined || data.fileUrl !== undefined || data.data !== undefined,
    { message: 'At least one content field must be provided' }
  );

export const messagesRouter = router({
  /**
   * List messages for a thread
   */
  list: protectedProcedure
    .input(
      z.object({
        threadId: z.string().uuid(),
        limit: z.number().int().min(1).max(100).default(100),
        before: z.string().uuid().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      // First verify thread ownership
      const [thread] = await ctx.db
        .select({ id: threads.id })
        .from(threads)
        .where(and(eq(threads.id, input.threadId), eq(threads.userId, ctx.user.id)))
        .limit(1);

      if (thread === undefined) {
        return [];
      }

      const results = await ctx.db
        .select()
        .from(messages)
        .where(eq(messages.threadId, input.threadId))
        .orderBy(desc(messages.createdAt))
        .limit(input.limit);

      return results.reverse();
    }),

  /**
   * Send a user message to a thread
   */
  send: protectedProcedure
    .input(
      z.object({
        threadId: z.string().uuid(),
        content: messageContentSchema,
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Verify thread ownership
      const [thread] = await ctx.db
        .select({ id: threads.id })
        .from(threads)
        .where(and(eq(threads.id, input.threadId), eq(threads.userId, ctx.user.id)))
        .limit(1);

      if (thread === undefined) {
        throw new Error('Thread not found or access denied');
      }

      // Insert user message
      const [message] = await ctx.db
        .insert(messages)
        .values({
          threadId: input.threadId,
          role: 'user',
          content: input.content,
        })
        .returning();

      // Update thread timestamp
      await ctx.db
        .update(threads)
        .set({ updatedAt: new Date() })
        .where(eq(threads.id, input.threadId));

      return message;
    }),

  /**
   * Get a single message by ID
   */
  get: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const [message] = await ctx.db.select().from(messages).where(eq(messages.id, input.id)).limit(1);

      if (message === undefined) {
        return null;
      }

      // Verify thread ownership
      const [thread] = await ctx.db
        .select({ id: threads.id })
        .from(threads)
        .where(and(eq(threads.id, message.threadId), eq(threads.userId, ctx.user.id)))
        .limit(1);

      return thread !== undefined ? message : null;
    }),
});
