import StatCard from "./StatCard";
import { Ticket, Clock, CircleCheck } from "lucide-react";

type TicketStatsProps = {
  total: number;
  closed: number;
  open: number;
};

const TicketStats = ({total,closed,open}:TicketStatsProps) => {
  const stats = [
    {
      title: "Total tickets",
      value: total,
      description: "All submitted tickets",
      icon: Ticket,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Open tickets",
      value: open,
      description: "Awaiting resolution",
      icon: Clock,
      color: "bg-amber-100 text-amber-600",
    },
    {
      title: "Closed tickets",
      value: closed,
      description: "Successfully resolved",
      icon: CircleCheck,
      color: "bg-green-100 text-green-600",
    },
  ];


  return (
    <>
      {stats.map(stat => <StatCard key={stat.title} {...stat} />)}
    </>
  )
};

export default TicketStats;