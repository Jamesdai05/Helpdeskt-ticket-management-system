export type NavLink = {
  label: string;
  href: string;
};

export const userLinks: NavLink[] = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "My Tickets", href: "/tickets/mine" },
  { label: "New Ticket", href: "/tickets/new" },
];

export const guestLinks: NavLink[] = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
];

export const adminLinks: NavLink[] = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "All Tickets", href: "/tickets" },
  { label: "Users", href: "/admin/users" },
];
