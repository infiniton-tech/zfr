import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { isValidObjectId } from "mongoose";
import { connectDB } from "@/lib/db";
import { auth } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { User } from "@/models";

const fail = (status: number, code: string, message: string) =>
  NextResponse.json({ error: { code, message } }, { status });

/** Changes the email and/or password an account signs in with. */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth();
    if (!session?.user || session.user.role !== "admin") {
      return fail(403, "UNAUTHORIZED", "Admin access required");
    }

    const { id } = await params;
    if (!isValidObjectId(id)) return fail(404, "NOT_FOUND", "User not found");

    const body = await request.json();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");
    const currentPassword = String(body.currentPassword ?? "");

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return fail(400, "VALIDATION_ERROR", "Invalid email address");
    }
    if (password && password.length < 6) {
      return fail(400, "VALIDATION_ERROR", "Password must be at least 6 characters");
    }

    await connectDB();

    // An unattended admin session must not be enough to take over an account
    const actor = await User.findById(session.user.id).select("passwordHash role").lean();
    if (actor?.role !== "admin") return fail(403, "UNAUTHORIZED", "Admin access required");
    if (!(await bcrypt.compare(currentPassword, actor.passwordHash))) {
      return fail(400, "VALIDATION_ERROR", "Your current password is incorrect");
    }

    const user = await User.findById(id);
    if (!user) return fail(404, "NOT_FOUND", "User not found");
    if (await User.exists({ email, _id: { $ne: id } })) {
      return fail(409, "CONFLICT", "A user with this email already exists");
    }

    const previousEmail = user.email;
    user.email = email;
    if (password) user.passwordHash = await bcrypt.hash(password, 12);
    await user.save();

    logAudit(session, {
      action: "update",
      entity: "user",
      entityId: String(user._id),
      entityLabel: `${user.name} (${user.email})`,
      summary: password ? "Changed sign-in details, including password" : "Changed sign-in details",
      changes: email === previousEmail ? undefined : { email },
    });

    return NextResponse.json({
      data: { _id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch {
    return fail(500, "INTERNAL_ERROR", "Failed to update user");
  }
}
