import { useLocation } from "react-router-dom";
import CustomButton from "./ui/CustomButton";
import { Spinner } from "@radix-ui/themes";

const Headers = ({ name, picture, isSyncing, syncDashboard }) => {
  const pathname = useLocation().pathname.split("/")[1];
  const pageTitle = pathname[0].toUpperCase() + pathname.slice(1);

  return (
    <div className="flex items-center justify-between border-b border-gray-300 shadow-md px-6 py-4 bg-white">
      <div className="flex items-center gap-2">
        <p className="text-sm text-black font-medium">
          Account Management System /{" "}
          <span className="text-blue-800">{pageTitle}</span>
        </p>
      </div>
      <div className="flex items-center gap-2.5">
        <img src={picture} alt="Profile" className="w-8 h-8 rounded-full" />
        <span className="text-gray-600 font-semibold text mr-2">{name}</span>

        <CustomButton
          variant="classic"
          disabled={isSyncing}
          onClick={syncDashboard}
          className="flex-1 py-3 px-4 border border-gray-200 text-gray-800 hover:bg-gray-50 font-semibold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer text-center"
          color="bg-blue-500"
        >
          {isSyncing ? (
            <span className="flex items-center gap-2">
              <Spinner size="1" />
              Syncing...
            </span>
          ) : (
            "Sync Now"
          )}
        </CustomButton>
      </div>
    </div>
  );
};

export default Headers;
