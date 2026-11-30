import Link from "next/link";
import { Plus } from "lucide-react"
import { requireAuth } from "@/lib/auth";

const DashboardPage = async() => {

  const user = await requireAuth();

  return (
    <div className="min-h-screen max-w-2xl px-4 items-center bg-blue-50 flex flex-col mx-auto">
      <section className="w-full title flex justify-between items-center">
        <div>
          <h1 className="text-bolder text-2xl">Welcome back,{user.name}!</h1>
          <p className="text-sm text-slate-500 mt-1">
            Here is an overview of your support tickets.
          </p>
        </div>
        <Link
          href="/tickets/new"
          className="bg-blue-600 rounded-md flex items-center text-white px-2 py-1 text-md"
        >
          <Plus size={18}/>
          <span>New Ticket</span>
        </Link>
      </section>
      <section className="grid grid-cols-12 gap-4">

      </section>
    </div>
  );
}
export default DashboardPage;