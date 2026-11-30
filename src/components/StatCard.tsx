import { Ticket } from "lucide-react"
import type { LucideIcon } from "lucide-react";

type StatCardProps = {
  title: string;
  value: number;
  description: string;
  icon: LucideIcon;
  color: string;
};

const StatCard = ({title,value,description,icon:Icon,color}:StatCardProps) => {
  return (
    <div className="min-w-75 border border-slate-200 bg-white shadow-sm p-5 rounded">
      <div className="flex flex-col gap-4">
        <div className="text-sm font-medium text-slate-600">{title}</div>
        <div className={`rounded-lg p-3 ${color}`}>
          <Icon size={24} />
        </div>
      </div>
      <p className="mt-4 text-2xl">{value}</p>
      <p className="mt-2 text-md font-bold">{description}</p>
    </div>
  );
}
export default StatCard