"use client"
import { BarChart,Bar,XAxis,YAxis,CartesianGrid,Tooltip,ResponsiveContainer,LabelList } from "recharts";


type ChartProps = {
  total: number;
  open: number;
  close: number;
}

const Chart = ({ total, open, close }: ChartProps) => {

  const stats = [
    {
      name: "Total",
      value: total,
      fill: "#2563eb",
    },
    {
      name: "Open",
      value: open,
      fill: "#f59e0b",
    },
    {
      name: "Closed",
      value: close,
      fill: "#16a34a",
    },
  ];


  return (
    <section className="w-full rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold">Ticket Statistics</h2>
      <p className="mt-1 text-sm text-slate-500">Overview of ticket status</p>
      <div className="mt-6 h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={stats} margin={{ top: 20, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="name" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Bar dataKey="value" name="Tickets" radius={[6, 6, 0, 0]} maxBarSize={80}>
              <LabelList dataKey="value" position="top" />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
export default Chart