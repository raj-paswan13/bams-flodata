import React from "react";
import { DashboardIcon, LayersIcon, PaddingIcon } from "@radix-ui/react-icons";
import { Link, useLocation } from "react-router-dom";
import { Logout } from "./Logout";
import {
  FileSpreadsheet,
  FileSpreadsheetIcon,
  Landmark,
  LayoutDashboardIcon,
} from "lucide-react";

const sidebarNavigation = [
  {
    name: "Dashboard",
    icon: <LayoutDashboardIcon className="h-4 w-4" />,
    route: "/dashboard",
  },
  {
    name: "Sheets",
    icon: <FileSpreadsheetIcon className="h-4 w-4" />,
    route: "/",
  },
];

const Sidebar = () => {
  const pathname = useLocation().pathname;

  return (
    <main className="flex flex-col items-center w-1/6 px-3 py-4 pb-6 sticky top-0 h-screen shadow-md bg-blue-50/10">
      <div className="flex items-center justify-center pt-4 gap-2">
        <Landmark width={40} height={40} className="text-blue-800" />
        <div className="flex flex-col gap-1">
          <p className="text-sm font-semibold"> Account MIS </p>
          <span className="text-xs font-medium text-gray-500">
            Control Tower
          </span>
        </div>
      </div>

      <div className="flex flex-col mt-6 gap-2 w-full">
        {sidebarNavigation.map((item) => (
          <Link
            to={item.route}
            key={item.name}
            className={`${pathname === item.route ? "bg-blue-600/90 text-white" : ""} flex items-center font-medium gap-2 px-4 py-2 hover:bg-blue-600/90 hover:text-white transition-all duration-200 rounded-md`}
          >
            {item.icon}
            <span className="text-[13px]">{item.name}</span>
          </Link>
        ))}
      </div>

      <div className="mt-auto">
        < Logout className="!text-sm !w-full" />
      </div>
    </main>
  );
};

export default Sidebar;
