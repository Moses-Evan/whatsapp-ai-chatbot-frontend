import { uniqueId } from "lodash";
import { CalendarDays, ClipboardList, House, MessageSquareText, type LucideIcon } from "lucide-react";

export interface ChildItem {
  id?: number | string;
  name: string;
  icon?: LucideIcon;
  items?: ChildItem[];
  item?: unknown;
  url?: string;
  color?: string;
  disabled?: boolean;
  subtitle?: string;
  badge?: boolean;
  badgeType?: string;
  badgeContent?: string;
  isActive?: boolean;
  external?: boolean;
  isPro?: boolean;
}

export interface MenuItem {
  heading?: string;
  name?: string;
  icon?: LucideIcon;
  id?: number;
  to?: string;
  item?: MenuItem[];
  items?: ChildItem[];
  url?: string;
  disabled?: boolean;
  subtitle?: string;
  badgeType?: string;
  badge?: boolean;
  badgeContent?: string;
  isActive?: boolean;
  isPro?: boolean;
}

const SidebarContent: MenuItem[] = [
  {
    heading: "Workspace",
    items: [
      { id: uniqueId(), name: "Overview", icon: House, url: "/" },
      { id: uniqueId(), name: "Appointments", icon: CalendarDays, url: "/appointments" },
    ],
  },
  {
    heading: "WhatsApp",
    items: [
      { id: uniqueId(), name: "Messages", icon: MessageSquareText, url: "/messages" },
      { id: uniqueId(), name: "Appointment menu", icon: ClipboardList, url: "/appointment-menu" },
    ],
  },
];

export default SidebarContent;
