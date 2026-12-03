import { notFound } from "next/navigation";
import { getTicketById } from "@/lib/data/tickets"
import EditTicketForm from "./EditTicketForm";
import { Ticket as TicketModel } from "@/generated/prisma/client";

export type Ticket = Pick<TicketModel, "description" | "priority" | "subject" | "id">


const EditTicketPage = async({params}:{params:Promise<{id:string}>}) => {
  const { id } = await params

  const { ticket } = await getTicketById(id);
  if (!ticket) notFound();
  // console.log(ticket);

  return (
    <div className="min-h-screen px-4 justify-center items-center bg-blue-50 flex">
      <EditTicketForm ticket={ticket} />
    </div>
  )
}
export default EditTicketPage;
