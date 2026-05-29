import { FileSpreadsheetIcon, LayoutDashboardIcon, UsersRound } from "lucide-react";

export const NavLinks = [
  { name: "Dashboard", icon: <LayoutDashboardIcon className="h-4 w-4" />, route: "/dashboard", },
  { name: "Sheets", icon: <FileSpreadsheetIcon className="h-4 w-4" />, route: "/", },
  { name: "Collaborated View", icon: <UsersRound className="h-4 w-4" />, route: "/collaborated-view", },
];