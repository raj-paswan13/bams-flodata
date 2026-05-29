import { useAuthStore } from "../store/authStore";
import { ExitIcon } from "@radix-ui/react-icons";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Cookies from "js-cookie";
import CustomButton from "./ui/CustomButton";

export function Logout({ className = "", text = "Sign Out", icon = <ExitIcon /> }) {
  const { logout, accessToken } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await axios.post(
        "http://localhost:8000/api/auth/logout",
        {},
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );
    } catch (error) {
      console.error("Backend logout error:", error);
    } finally {
      logout();
      localStorage.removeItem("auth-storage");
      Cookies.remove("access_token");
      navigate("/login");
    }
  };

  return (
    <CustomButton
      onClick={handleLogout}
      className={`shrink-0 justify-center ${className}`}
      variant="outline"
      size="3"
    >
      {icon} {text}
    </CustomButton>
  );
}