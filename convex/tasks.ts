import { v } from "convex/values";
import { query } from "./_generated/server";

// This is a placeholder query - you can delete this file if not needed
export const get = query({
  args: {},
  returns: v.array(v.any()),
  handler: async (ctx) => {
    // Return empty array since we don't have a tasks table
    return [];
  },
});
