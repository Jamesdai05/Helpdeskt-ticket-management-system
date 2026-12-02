import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import { getUserDashboardData } from "@/actions/dashboard";
import TicketStats from "@/components/TicketStats";
import TicketItem from "@/components/TicketItem";
import Chart from "@/components/Chart";

const DashboardPage = async () => {
  const { user, total, closed, open, recentTickets } = await getUserDashboardData();
  // console.log(total,closed,open)

  return (
    <div className="min-h-screen max-w-5xl px-4 items-center flex flex-col mx-auto gap-6 mt-10">
      <section className="w-full title flex justify-between items-center">
        <div>
          <h1 className="text-bolder text-2xl">Welcome back,{user.name}!</h1>
          <p className="text-sm text-slate-500 mt-1">
            Here is an overview of your support tickets.
          </p>
        </div>
        <Link
          href="/tickets/new"
          className="bg-blue-600 rounded-md flex items-center text-white px-4 py-2 text-md"
        >
          <Plus size={18} />
          <span>New Ticket</span>
        </Link>
      </section>
      <section className="w-full grid grid-cols-1 gap-6 sm:grid-cols-3">
        <TicketStats total={total} closed={closed} open={open} />
      </section>
      <section className="w-full bg-white rounded-md p-6">
        <div className="flex justify-between items-center">
          <h2 className="font-semibold text-xl">Recent Tickets</h2>
          <Link
            href={"/tickets"}
            className="text-sm text-blue-400 hover:text-blue-600 hover:underline flex"
          >
            View All Tickets{" "}
            <span>
              <ArrowRight size={18} />
            </span>
          </Link>
        </div>
        <div>
          <div className="flex justify-between gap-6 items-center">
            <p className="font-bold col-span-2 text-slate-200">Subject</p>
            <p className="font-bold text-slate-200">Status</p>
            {/* <p className="font-bold text-slate-200">CreatedBy</p> */}
          </div>
          <ul className="space-y-2 rounded-sm">
            {recentTickets.map((ticket) => (
              <TicketItem key={ticket.id} ticket={ticket} user={user} />
            ))}
          </ul>
        </div>
      </section>
      <Chart total={total} close={closed} open={open} />
    </div>
  );
};
export default DashboardPage;
