"use client"

import { useActionState } from "react";
import { editTicketById, type ResponseRe } from "@/actions/ticket.actions";
import { type Ticket } from "./page";
import Link from 'next/link';
import { Priority } from "@/generated/prisma/enums";

const EditTicketForm = ({ ticket }: { ticket: Ticket }) => {
  const action = editTicketById.bind(null, String(ticket.id))

  const initalState: ResponseRe = { success: false, message: "" };

  const [state,formAction,isPending]=useActionState(action,initalState)

  return (
    <div className="w-full max-w-md bg-white shadow-md rounded-lg p-8 border border-gray-200">
      <h1 className="text-3xl font-bold mb-6 text-center text-blue-600">Update A Support Ticket</h1>
      {state.message && !state.success && (
        <p className="text-red-500 text-center mb-4">{state.message}</p>
      )}
      <form action={formAction} className="space-y-4 text-gray-700">
        <input
          type="text"
          className="w-full border border-gray-200 p-3 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
          name="subject"
          id="subject"
          defaultValue={state.values?.subject ?? ticket.subject}
          placeholder="Enter the subject"
        />
        {state.errors?.subject && <p className="text-red-500 text-sm">{state.errors.subject[0]}</p>}
        <textarea
          className="w-full border border-gray-200 p-3 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
          name="description"
          id="description"
          placeholder="Enter the description"
          rows={4}
          defaultValue={state.values?.description ?? ticket.description}
          // required
        />
        {state.errors?.description && (
          <p className="text-red-500 text-sm">{state.errors.description[0]}</p>
        )}
        <select
          name="priority"
          id="priority"
          className="w-full border border-gray-200 p-3 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
          defaultValue={state.values?.priority ?? ticket.priority}
        >
          {Object.values(Priority).map((p) => (
            <option key={p} value={p}>
              {p.charAt(0) + p.slice(1).toLowerCase()}
            </option>
          ))}
        </select>
        {state.errors?.priority && (
          <p className="text-red-500 text-sm">{state.errors.priority[0]}</p>
        )}
        <div className="flex justify-center gap-6">
          <button
            className="bg-blue-500 rounded focus:outline-none focus:ring-2 focus:ring-blue-400 px-4 py-2 text-white  hover:bg-blue-600 transition"
            type="submit"
            disabled={isPending}
          >
            {isPending ? "Submitting..." : "Submit"}
          </button>
          <Link
            href={`/tickets/${ticket.id}`}
            className="bg-blue-500 rounded focus:outline-none focus:ring-2 focus:ring-blue-400 px-4 py-2 text-white hover:bg-blue-600 transition"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
export default EditTicketForm