import { createHash, timingSafeEqual } from "crypto";
import bcryptjs from "bcryptjs";
import { User } from "@/models";

const digest = (value: string) => createHash("sha256").update(value).digest();
const matches = (a: string, b: string) => timingSafeEqual(digest(a), digest(b));

/**
 * Way back in for the store owner when no admin login works.
 *
 * With ADMIN_EMAIL and ADMIN_PASSWORD both set on the server, signing in with
 * exactly those values creates that admin, or resets its password if the
 * account already exists. Remove both once signed in: while they are set they
 * keep working as a login, whatever the password is changed to in the admin.
 *
 * Call after connectDB().
 */
export async function restoreOwnerLogin(email: string, password: string): Promise<void> {
  const ownerEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const ownerPassword = process.env.ADMIN_PASSWORD;
  if (!ownerEmail || !ownerPassword) return;
  if (!matches(email, ownerEmail) || !matches(password, ownerPassword)) return;

  const user = await User.findOne({ email: ownerEmail }).select("passwordHash role").lean();
  if (user?.role === "admin" && (await bcryptjs.compare(password, user.passwordHash))) return;

  await User.updateOne(
    { email: ownerEmail },
    {
      $set: { passwordHash: await bcryptjs.hash(password, 12), role: "admin" },
      $setOnInsert: { name: "ZFR Admin" },
    },
    { upsert: true }
  );
}
