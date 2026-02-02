/**
 * Agents Router
 *
 * tRPC router for agent registry and discovery.
 *
 * @module @membrane/api
 */

import { and, desc, eq, ilike, inArray } from 'drizzle-orm';
import { z } from 'zod';

import { agents } from '@membrane/db';
import { type AgentManifest, verificationTierSchema } from '@membrane/uap';

import { protectedProcedure, publicProcedure, router } from '../trpc.js';

export const agentsRouter = router({
  /**
   * List available agents (public)
   */
  list: publicProcedure
    .input(
      z.object({
        limit: z.number().int().min(1).max(100).default(50),
        offset: z.number().int().min(0).default(0),
        category: z.string().optional(),
        search: z.string().optional(),
        verificationTier: verificationTierSchema.optional(),
        featured: z.boolean().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const conditions = [eq(agents.listed, true)];

      if (input.verificationTier !== undefined) {
        conditions.push(eq(agents.verificationTier, input.verificationTier));
      }

      if (input.featured !== undefined) {
        conditions.push(eq(agents.featured, input.featured));
      }

      const results = await ctx.db
        .select()
        .from(agents)
        .where(and(...conditions))
        .orderBy(desc(agents.totalUsers))
        .limit(input.limit)
        .offset(input.offset);

      return results.map((agent) => ({
        id: agent.id,
        manifest: agent.manifest as AgentManifest,
        verificationTier: agent.verificationTier,
        totalInvocations: agent.totalInvocations,
        totalUsers: agent.totalUsers,
        avgRating: agent.avgRating !== null ? Number(agent.avgRating) : null,
        featured: agent.featured,
        categories: agent.categories,
      }));
    }),

  /**
   * Get a single agent by ID
   */
  get: publicProcedure
    .input(z.object({ id: z.string().min(1) }))
    .query(async ({ ctx, input }) => {
      const [agent] = await ctx.db.select().from(agents).where(eq(agents.id, input.id)).limit(1);

      if (agent === undefined) {
        return null;
      }

      return {
        id: agent.id,
        manifest: agent.manifest as AgentManifest,
        manifestUrl: agent.manifestUrl,
        verificationTier: agent.verificationTier,
        verifiedAt: agent.verifiedAt,
        totalInvocations: agent.totalInvocations,
        totalUsers: agent.totalUsers,
        avgRating: agent.avgRating !== null ? Number(agent.avgRating) : null,
        featured: agent.featured,
        categories: agent.categories,
        createdAt: agent.createdAt,
        updatedAt: agent.updatedAt,
      };
    }),

  /**
   * Get agents by multiple IDs
   */
  getMany: publicProcedure
    .input(z.object({ ids: z.array(z.string().min(1)).min(1).max(50) }))
    .query(async ({ ctx, input }) => {
      const results = await ctx.db.select().from(agents).where(inArray(agents.id, input.ids));

      return results.map((agent) => ({
        id: agent.id,
        manifest: agent.manifest as AgentManifest,
        verificationTier: agent.verificationTier,
      }));
    }),

  /**
   * Search agents by name or description
   */
  search: publicProcedure
    .input(
      z.object({
        query: z.string().min(1).max(200),
        limit: z.number().int().min(1).max(50).default(20),
      })
    )
    .query(async ({ ctx, input }) => {
      // Simple search using ILIKE on agent ID
      // In production, this would use full-text search or a search service
      const results = await ctx.db
        .select()
        .from(agents)
        .where(and(eq(agents.listed, true), ilike(agents.id, `%${input.query}%`)))
        .orderBy(desc(agents.totalUsers))
        .limit(input.limit);

      return results.map((agent) => ({
        id: agent.id,
        manifest: agent.manifest as AgentManifest,
        verificationTier: agent.verificationTier,
        totalUsers: agent.totalUsers,
      }));
    }),

  /**
   * Register/refresh an agent from manifest URL (admin or agent owner)
   */
  register: protectedProcedure
    .input(
      z.object({
        manifestUrl: z.string().url(),
      })
    )
    .mutation(async ({ input }) => {
      // In production, this would:
      // 1. Fetch the manifest from the URL
      // 2. Validate it against the schema
      // 3. Upsert into the agents table
      // For now, return a placeholder response

      return {
        success: true,
        message: `Agent registration initiated for ${input.manifestUrl}`,
      };
    }),
});
