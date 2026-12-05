"use server";
// import * as Sentry from "@sentry/nextjs";
import { logEvent } from "@/utils/sentry";

import { prisma } from "@/db/prisma";

import { revalidatePath } from "next/cache";
// import { getCurrentUser } from "@/actions/currentUser";
import { requireAuth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { ticketSchema, type TicketData } from "@/lib/data/ticket.schema";
import z from "zod";
import { Status } from "@/generated/prisma/enums";

type SessionUser = Awaited<ReturnType<typeof requireAuth>>;

// Admins may act on any ticket; everyone else only on their own.
const ticketAccessFilter = (user: SessionUser) =>
  user.role === "ADMIN" ? {} : { userId: user.id };

const parseTicketId = (id: string) => {
  const ticketId = Number(id);
  return Number.isSafeInteger(ticketId) && ticketId > 0 ? ticketId : null;
};

type FormType = {
  subject: string;
  description: string;
  priority: string;
}

export type ResponseRe = {
  success: boolean;
  message: string;
  errors?: Partial<Record<keyof TicketData, string[]>>;
  values?: FormType;
};

export async function createTicket(prevState: ResponseRe, formData: FormData): Promise<ResponseRe> {
  const user = await requireAuth();

  const result = ticketSchema.safeParse({
    subject: formData.get("subject"),
    description: formData.get("description"),
    priority: formData.get("priority"),
  });

  if (!result.success) {
    const { fieldErrors } = z.flattenError(result.error);

    logEvent("Ticket data validation falied.", "ticket", {}, "warning");
    return {
      success: false,
      message: "Falied to validate the ticket data.",
      errors: fieldErrors,
      values: {
        subject:String(formData.get("subject") ?? ""), // to check the default value and so user can
        description:String(formData.get("description") ?? ""),
        priority:String(formData.get("priority") ?? ""),
      }
    };
  }

  const { subject, description, priority } = result.data;


  try {
    // creation of ticket
    const ticket = await prisma.ticket.create({
      data: {
        subject,
        description,
        priority,
        status:Status.OPEN,
        user: {
          connect: { id: user.id },
        },
      },
    });

    logEvent(`Ticket created:${ticket.id}`, "ticket", { ticketId: ticket.id }, "info");
    // console.log("Previous state:", prevState);
    // console.log("Form data:", Object.fromEntries(formData));

    revalidatePath("/tickets");
    return { success: true, message: "New ticket are created successfully!" };
  } catch (error) {
    logEvent(
      "Ticket creation failed",
      "ticket",
      { priority: formData.get("priority") }, // no user-entered text
      "error",
      error
    );
    console.error(error);
    return { success: false, message: "Ticket creation is failed!" };
  }
}

export async function editTicketById(
  id: string,
  prevState: ResponseRe,
  formData: FormData
): Promise<ResponseRe> {
  const user = await requireAuth();

  const ticketId = parseTicketId(id);

  if (ticketId === null) {
    return { success: false, message: "Invalid ticket id." };
  }

  //input validatin
  const result = ticketSchema.safeParse({
    subject: formData.get("subject"),
    description: formData.get("description"),
    priority: formData.get("priority"),
  });

  if (!result.success) {
    const { fieldErrors } = z.flattenError(result.error);

    logEvent("Ticket data validation failed.", "ticket", { ticketId }, "warning");

    return {
      success: false,
      message: "Ticket data validation failed.",
      errors: fieldErrors,
      values: {
        subject: String(formData.get("subject") ?? ""), // to check the default value and so user can
        description: String(formData.get("description") ?? ""),
        priority: String(formData.get("priority") ?? ""),
      },
    };
  }

  const { subject, description, priority } = result.data;

  try {
    // updateMany returns a count instead of throwing when nothing matches
    const { count } = await prisma.ticket.updateMany({
      where: { id: ticketId, ...ticketAccessFilter(user) },
      data: {
        subject,
        description,
        priority,
      },
    });
    if (count === 0) {
      return { success: false, message: "Ticket not found or access denied." };
    }
  } catch (err) {
    console.error("Error in updating the ticket", err);
    return { success: false, message: "Ticket failed to update." };
  }
  revalidatePath("/tickets");
  revalidatePath(`/tickets/${id}`);
  redirect(`/tickets/${id}`);
}

export async function closeTheTicketById(
  id: string,
  _prevState: ResponseRe,
  _formData?: FormData
): Promise<ResponseRe> {
  const user = await requireAuth();
  try {
    const ticketId = parseTicketId(id);

    if (ticketId === null) {
      logEvent("Invalid ticket id", "ticket", {}, "warning");
      return { success: false, message: "Invalid ticket id." };
    }

    const tickets = await prisma.ticket.updateMany({
      where: {
        id: ticketId,
        ...ticketAccessFilter(user),
        status: {
          not: "CLOSE",
        },
      },
      data: {
        status: "CLOSE",
      },
    });

    if (tickets.count === 0) {
      return { success: false, message: "Ticket not found or already closed!" };
    }
  } catch (e) {
    console.error("Error occurred during update", e);
    return { success: false, message: "Failed to update the ticket." };
  }

  revalidatePath("/tickets");
  revalidatePath("/dashboard");
  revalidatePath(`/tickets/${id}`);
  // redirect("/tickets")
  return { success: true, message: "Ticket has been closed." };
}

// Admin-only: permanently remove a ticket.
export async function deleteTicketById(
  id: string,
  _prevState: ResponseRe,
  _formData?: FormData
): Promise<ResponseRe> {
  const user = await requireAuth();

  if (user.role !== "ADMIN") {
    logEvent("Non-admin tried to delete a ticket", "ticket", { userId: user.id }, "warning");
    return { success: false, message: "You are not allowed to delete tickets." };
  }

  const ticketId = parseTicketId(id);
  if (!ticketId) {
    return { success: false, message: "Invalid ticket id." };
  }

  try {
    const { count } = await prisma.ticket.deleteMany({ where: { id: ticketId } });

    if (count === 0) {
      return { success: false, message: "Ticket not found." };
    }

    logEvent(`Ticket deleted:${ticketId}`, "ticket", { ticketId, userId: user.id }, "info");
  } catch (error) {
    logEvent("Ticket deletion failed", "ticket", { ticketId }, "error", error);
    return { success: false, message: "Failed to delete the ticket." };
  }

  revalidatePath("/tickets");
  revalidatePath("/tickets/mine");
  revalidatePath("/dashboard");
  return { success: true, message: "Ticket has been deleted." };
}
