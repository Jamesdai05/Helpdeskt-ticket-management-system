import "server-only";

import { prisma } from "@/db/prisma";
import { requireAdmin } from "@/lib/auth";
import { logEvent } from "@/utils/sentry";
import { Status } from "@/generated/prisma/enums";
import { countReset } from "console";

// Read-only data access for the admin users list.
// Kept out of "use server" files so it is NOT exposed as a public server-action endpoint.

export async function getUsersWithTicketCounts() {
  await requireAdmin();

  try {
    const [users, statusCounts] = await Promise.all([
      prisma.user.findMany({
        // never select the password hash
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          createdAt: true,
          _count: { select: { tickets: true } },
        },
        orderBy: [{ role: "asc" }, { createdAt: "desc" }],
      }),
      prisma.ticket.groupBy({
        by: ["userId","status"],
        _count: { _all: true },
      }),

      // prisma.ticket.groupBy({
      //   by: ["userId"],
      //   where: { status: "CLOSE" },
      //   _count:{_all:true},
      // })
    ]);

    const counts= new Map(statusCounts.map((row) => [`${row.userId}:${row.status}`,row._count._all]));

    const countFor =(userId:string,status:Status)=>counts.get(`${userId}:${status}`) ?? 0;

    return users.map(({ _count, ...user }) => ({
      ...user,
      totalTickets: _count.tickets,
      openTickets: countFor(user.id,"OPEN"),
      closedTickets:countFor(user.id,"CLOSE"),
    }));
  } catch (error) {
    logEvent("Failed to fetch users list", "admin", {}, "error", error);
    throw error;
  }
}

export type AdminUserRow = Awaited<ReturnType<typeof getUsersWithTicketCounts>>[number];
