import { v } from "convex/values";
import { mutation } from "./_generated/server";

export const createUser = mutation({
  args: {
    name: v.string(),
    email: v.string(),
  },

  handler: async (ctx, args) => {

    // Check if user already exists
    const userData = await ctx.db
      .query("users")
      .filter((q) => q.eq(q.field("email"), args.email))
      .collect();

    // If user NOT exist → create
    if (userData.length === 0) {
      const data = {
        name: args.name,
        email: args.email,
        credits: 50000,
      };

      const result = await ctx.db.insert("users", data);

      console.log("User created:", result);

      return data;
    }

    // If user exists → return existing user
    return userData[0];
  },
});
