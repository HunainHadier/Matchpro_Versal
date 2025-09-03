
import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

export const AuthContext = createContext();

// eslint-disable-next-line react/prop-types
export const AuthProvider = ({ children }) => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(() => {
    const storedData = localStorage.getItem("data");
    return storedData ? JSON.parse(storedData) : null;
  });
  const [user, setUser] = useState(null);
  const [userList, setUserList] = useState([]);
  const [service, setService] = useState("");
  const [roles, setRoles] = useState([]); // changed to array

  const BASE_URL = process.env.REACT_APP_BASE_URL;

  const clientId = data?.clientId || "";
  const locationId = data?.locationId || "";
  const userId = data?.userId || "";
  const authorizationToken = `Bearer ${data?.token}`;

  // ✅ Get User by ID
  const getUserById = async () => {
    if (!userId) return;
    try {
      const response = await fetch(`${BASE_URL}/GetUserById?userId=${userId}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: authorizationToken,
          clientId,
          locationId,
        },
      });
      if (!response.ok) throw new Error("Failed to fetch user");
      const userData = await response.json();
      setUser(userData);
    } catch (error) {
      console.error("Error fetching user:", error);
    }
  };

  // ✅ Store data in local storage
  const storeDataInLS = (newData) => {
    setData(newData);
    localStorage.setItem("data", JSON.stringify(newData));
  };

  // ✅ Logout function
  const userLogout = () => {
    setData(null);
    localStorage.removeItem("data");
  };

  // ✅ Get user list
  const getUserList = async () => {
    try {
      const response = await fetch(`${BASE_URL}/GetUserList`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: authorizationToken,
          clientId,
          locationId,
        },
      });

      if (response.ok) {
        const listData = await response.json();
        setUserList(listData);
      } else {
        console.log("Error fetching user list:", response);
      }
    } catch (error) {
      console.log("User list error:", error);
    }
  };

  // ✅ Get user roles
  const getUserRoles = async () => {
    try {
      const response = await fetch(`${BASE_URL}/GetUserRoles/`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: authorizationToken,
        },
      });
      if (!response.ok) throw new Error("Failed to fetch roles");
      const roleData = await response.json();
      setRoles(Array.isArray(roleData) ? roleData : [roleData]); // ensure it's array
    } catch (error) {
      console.error("Error fetching roles:", error);
    }
  };

  // ✅ Role-based helpers
  const hasRole = (allowedRoles) => {
    return roles.some((role) => allowedRoles.includes(role));
  };

  const isAdmin = () => hasRole(["Admin"]);
  const isOwner = () => hasRole(["Owner"]);
  const isManager = () => hasRole(["Manager"]);
  const isAdminOrOwner = () => hasRole(["Admin", "Owner"]);
  const isManagerOrAbove = () => hasRole(["Admin", "Owner", "Manager"]);

  // ✅ Initial fetch on load
  useEffect(() => {
    if (data) {
      getUserById();
      getUserList();
      getUserRoles();
    }
    setLoading(false);
  }, [data]);

  return (
    <AuthContext.Provider
      value={{
        storeDataInLS,
        userLogout,
        loggedInData: data,
        user,
        service,
        authorizationToken,
        loading,
        userList,
        clientId,
        locationId,
        userId,
        roles,
        getUserRoles,

        // ✅ Role-based access
        hasRole,
        isAdmin,
        isOwner,
        isManager,
        isAdminOrOwner,
        isManagerOrAbove,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// ✅ Custom hook for using Auth
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

