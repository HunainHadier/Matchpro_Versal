import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const Logout = () => {
  const navigate = useNavigate();

  useEffect(() => {
    alert()
    localStorage.removeItem("data")
    navigate("/login");
  }, [navigate]);

  return null; 
};

export default Logout;
