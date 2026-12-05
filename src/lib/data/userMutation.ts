"use server";

import { revalidatePath } from "next/cache";
import type { ResponseRe } from "@/actions/ticket.actions";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/db/prisma";
import { logEvent } from "@/utils/sentry";
import { Roles } from "@/generated/prisma/enums";

export async function deleteUserByAdmin(id: string): Promise<ResponseRe> {
  const admin = await requireAdmin();

  if (typeof id !=="string" ||!id.trim()) return { success: false, message: "Invalid user Id" };

  if (id === admin.id) return { success: false, message: "You can not delete your own account!" };

  try {
    const result = await prisma.user.deleteMany({
      where: {
        id,
        role:Roles.USER,
       },
    });

    if (result?.count === 0) return { success: false, message: "User not found or cannot be deleted." };
    logEvent(`User deleted: ${id}`, "admin", { userId: id, adminId: admin.id }, "info");
  }catch (err) {
    logEvent("Failed to delete the user", "admin", {userId:id}, "error", err);
    return { success: false, message: "Failed to delete the user." };
  }
  revalidatePath("/admin/users");
  revalidatePath("/admin/tickets");
  revalidatePath("/admin");
  return { success: true, message: "User has been deleted successfully." };
}
