"use client";

import { useActionState, useEffect } from "react";
import { createTicket } from "@/actions/ticket.actions";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Priority } from "@/generated/prisma/enums";

const NewTicketForm = () => {
  const [state, formAction,isPending] = useActionState(createTicket, {
    success: false,
    message: "",
  });

  const router = useRouter();
  useEffect(() => {
    // if the success is true, then ticket will be created and store in the database and page will be direct to the tickets page.
    if (state.success) {
      toast.success("Ticket has been created successfully!");
      router.push("/tickets");
    }
  }, [state.success, router]);

  return (
    <div className="w-full max-w-md bg-white shadow-md rounded-lg p-8 border border-gray-200">
      <h1 className="text-3xl font-bold mb-6 text-center text-blue-600">Summit A Support Ticket</h1>
      {state.message && !state.success && (
        <p className="text-red-500 text-center mb-4">{state.message}</p>
      )}
      <form action={formAction} className="space-y-4 text-gray-700">
        <input
          type="text"
          className="w-full border border-gray-200 p-3 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
          name="subject"
          id="subject"
          defaultValue={state.values?.subject}
          placeholder="Enter the subject"
        />
        {state.errors?.subject && <p className="text-red-500 text-sm">{state.errors.subject[0]}</p>}
        <textarea
          className="w-full border border-gray-200 p-3 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
          name="description"
          id="description"
          defaultValue={state.values?.description}
          placeholder="Enter the description"
          rows={4}
          // required
        />
        {state.errors?.description && (
          <p className="text-red-500 text-sm">{state.errors.description[0]}</p>
        )}
        <select
          name="priority"
          id="priority"
          className="w-full border border-gray-200 p-3 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
          defaultValue={state.values?.priority ?? Priority.LOW}
        >
          {Object.values(Priority).map((p) => (
            <option value={p} key={p}>
              {p.charAt(0) + p.slice(1).toLowerCase()}
            </option>
          ))}
        </select>
        {state.errors?.priority && (
          <p className="text-red-500 text-sm">{state.errors.priority[0]}</p>
        )}
        <button className="w-full bg-blue-500 rounded focus:outline-none focus:ring-2 focus:ring-blue-400 p-3 text-white text-xl diabled:opacity-50 disabled:cursor-not-allowed" disabled={isPending}>
          {isPending ? "Submitting..." : "Submit"}
        </button>
      </form>
    </div>
  );
};
export default NewTicketForm;
