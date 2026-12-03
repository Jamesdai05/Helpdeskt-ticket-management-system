"use client";

import Link from "next/link";

interface Ticket{
    priority: string;
    subject: string;
    id: number;
}

const TicketCard = ({ priority,subject, id }:Ticket) => {

    const getPriorityClass = (p:string) => {
        switch (p) {
            case "LOW":
                return "text-green-400 font-bold bg-lime-600 p-1 rounded";
            case "MEDIUM":
                return "text-yellow-600 font-bold bg-yellow-100 p-1 rounded";
            case "HIGH":
                return "text-red-600 font-bold bg-red-100 p-1 rounded";
        }
    }


  return (
      <div className="flex justify-between items-center bg-white rounded-lg border shadow border-gray-200 p-6">
          <div>
              <h2 className="text-xl text-center font-semibold">{ subject }</h2>
          </div>
          <div className="space-y-2 text-right">
              <div className="text-sm text-center text-gray-500">
                  Priority:{" "}
                  <span className={getPriorityClass(priority)}>{priority}</span>
              </div>
              <Link href={`/tickets/${id}`} className="inline-block mt-2 px-3 py-1 rounded transition text-center bg-blue-300 text-white">View More</Link>
          </div>
    </div>
  )
}
export default TicketCard;