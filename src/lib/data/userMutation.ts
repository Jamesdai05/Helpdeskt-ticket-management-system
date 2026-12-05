"use server";

import { revalidatePath } from "next/cache";
import type { ResponseRe } from "@/actions/ticket.actions";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/db/prisma";
import { logEvent } from "@/utils/sentry";
import { Roles } from "@/generated/prisma/enums";

export async function deleteUserByAdmin(id: string): Promise<ResponseRe> {
  const admin = await requireAdmin();

  if (!id) return { success: false, message: "Invalid user Id" };

  if (id === admin.id) return { success: false, message: "You can not delete your own account!" };

  try {
    const target = await prisma.user.findUnique({
      where: { id },
      select: { id: true, role: true },
    });

    if (!target) return { success: false, message: "User not found." };

    if (target.role === Roles.ADMIN) {
      const adminCount = await prisma.user.count({ where: { role: "ADMIN" } });
      if (adminCount <= 1) {
        return { success: false, message: "Cannot delete the last admin." };
      }
    }

    await prisma.user.delete({ where: { id } });
    logEvent(`User deleted: ${id}`, "admin", { userId: id, adminId: admin.id }, "info");
  } catch (err) {
    logEvent("Failed to delete the user", "admin", {userId:id}, "error", err);
    return { success: false, message: "Failed to delete the user." };
  }
  revalidatePath("/admin/users");
  return { success: true, message: "User has been deleted successfully." };
}
