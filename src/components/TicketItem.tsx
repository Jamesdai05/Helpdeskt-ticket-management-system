type TicketItemProps = {
  ticket: {
    id: number;
    subject: string;
    status: string;
  };
}

const TicketItem = ({ ticket }: TicketItemProps) => {
  const { status, subject, id } = ticket;
  // console.log(status);

  const isClosed = status === "CLOSE"

  const label = isClosed ? "Closed" : "Open";

  const bgColor = status === "CLOSE" ? "#dcfce7" : "#fef3c7";
  const textColor = isClosed ? "#15803d" : "#b45309";

  const style = {
    background: bgColor,
    padding: 4,
    borderRadius: 6,
    color:textColor
  }

  return (
    <li className="flex justify-between items-center border border-gray-500 showdow-sm p-1 rounded-sm">
      <div className="bg-white">
        <h5 className="text-lg">{subject}</h5>
        <p className="text-slate-500 text-sm">TicketID {id}</p>
      </div>
      <p style={style}>{label}</p>
      </li>

  )
}
export default TicketItem
