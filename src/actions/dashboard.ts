import "server-only";

import { prisma } from "@/db/prisma";
import { requireAuth } from "@/lib/auth";


export const getUserDashboardData = async () => {
  const user = await requireAuth();

  const where = { userId: user.id };

  const [total, closed, open, recentTickets] = await Promise.all([
    prisma.ticket.count(
      { where, }
    ),

    prisma.ticket.count({
      where: { ...where, status: "CLOSE" },
    }),

    prisma.ticket.count({
      where: {
        ...where,
        status: "OPEN"
      }
    }),
    prisma.ticket.findMany({
      where,
      orderBy: {
        createdAt: "desc",
      },
      take: 5,
    })
  ]);

  return {
    user,
    total,
    closed,
    open,
    recentTickets,
  };

}

