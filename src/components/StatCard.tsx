import { Ticket } from "lucide-react"

const StatCard = () => {
  return (
    <div className="flex flex-col gap-3 px-4 py-6">
      <div className="bg-slate-100 p-2">
        <Ticket size={18} />
      </div>
      <div className="total text-md text-slate-200">
        Total Tickets
      </div>
      <div className="text-lg text-bold">
        count
      </div>
    </div>
  )
}
export default StatCard