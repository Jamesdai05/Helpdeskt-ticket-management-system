import { NavLink } from "@/constants/navigations";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NavigationLinks = ({ links }: { links: NavLink[]; }) => {
  const pathname = usePathname();

  return (
    <ul className="hidden items-center gap-1 md:flex">
      {links.map((link) => {
        const isActive = pathname === link.href;
        return (
          <li key={link.label}>
            <Link
              aria-current={isActive ? "page" : undefined}
              className={`rounded-lg px-3 py-2 text-md font-medium text-white transition-colors ${isActive ? "bg-muted text-blue-600" : "text-white hover:bg-white/15"}`}
              href={link.href}
            >
              {link.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
};
export default NavigationLinks;
