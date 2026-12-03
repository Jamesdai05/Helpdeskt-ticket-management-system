"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { deleteTicketById, type ResponseRe } from "@/actions/ticket.actions";

type DeleteTicketButtonProps = {
  ticketId: number;
};

const DeleteTicketButton = ({ ticketId }: DeleteTicketButtonProps) => {
  const initialState: ResponseRe = { success: false, message: "" };
  const router = useRouter();

  const action = deleteTicketById.bind(null, String(ticketId));
  const [state, formAction, isPending] = useActionState(action, initialState);

  useEffect(() => {
    if (!state.message) return;
    if (state.success) {
      toast.success(state.message);
      router.push("/tickets");
    } else {
      toast.error(state.message);
    }
  }, [state, router]);

  return (
    <form
      action={formAction}
      onSubmit={(e) => {
        if (!window.confirm("Delete this ticket permanently? This cannot be undone.")) {
          e.preventDefault();
        }
      }}
      className="w-full flex justify-center"
    >
      <button
        type="submit"
        disabled={isPending}
        className="w-full p-2 rounded border border-red-600 text-red-600 hover:bg-red-50 disabled:opacity-50"
      >
        {isPending ? "Deleting..." : "Delete Ticket"}
      </button>
    </form>
  );
};

export default DeleteTicketButton;
