import PropTypes from "prop-types";
import React from "react";
import { Routes, Route } from "react-router-dom";
import { connect } from "react-redux";
import Logout from "./components/Logout";
import ProtectedRoute from "./components/ProtectedRoute";
import ShiftTable from "./pages/Tables/ShiftTable";

// Import Routes
import { userRoutes, authRoutes } from "./routes/allRoutes";

// Middleware
import Authmiddleware from "./routes/middleware/Authmiddleware";
import GuestRoute from "./routes/middleware/GuestRoute";

// Layout
import NonAuthLayout from "./components/NonAuthLayout";

// SCSS
import "./assets/scss/theme.scss";

// Fake backend
import fakeBackend from "./helpers/AuthType/fakeBackend";
fakeBackend();


// ✅ NEW Components
// import Header from "./components/VerticalLayout/Header";
import ShiftForm from "./pages/Forms/ShiftForm";
import EndShiftForm from "./pages/Forms/EndShiftForm";
import AddUser from "pages/Forms/AddUser";
import UserTable from "pages/Tables/UserTable";

// Import Routes





const App = () => {
  return (
    <React.Fragment>

      <Routes>
        {/* Public / Guest Routes */}
        {authRoutes.map((route, idx) => (
          <Route
            key={idx}
            path={route.path}
            element={
              <GuestRoute>
                <NonAuthLayout>{route.component}</NonAuthLayout>
              </GuestRoute>
            }
          />
        ))}

        {/* Protected Authenticated Routes */}
        {/* {userRoutes.map((route, idx) => (
          <Route
            key={idx}
            path={route.path}
            element={
              <Authmiddleware>
                {route.component}
              </Authmiddleware>
            }
          />
        ))} */}

        {userRoutes.map((route, idx) => {
          const WrappedComponent = route.roles ? (
            <ProtectedRoute allowedRoles={route.roles}>
              {route.component}
            </ProtectedRoute>
          ) : (
            <Authmiddleware>{route.component}</Authmiddleware>
          );

          return <Route key={idx} path={route.path} element={WrappedComponent} />;
        })}


        {/* Logout */}
        <Route path="/logout" element={<Logout />} />

        {/* Role-based protected route for Admin or Owner */}
        <Route
          path="/shift-table"
          element={
            <ProtectedRoute allowedRoles={["Admin", "Owner"]}>
              <ShiftTable />
            </ProtectedRoute>
          }
        />
        <Route
          path="//add-user"
          element={
            <ProtectedRoute allowedRoles={["Admin", "Owner"]}>
              <ShiftTable />
            </ProtectedRoute>
          }
        />

        <Route
          path="adduser"
          element={
            <ProtectedRoute allowedRoles={["Admin", "Owner"]}>
              <AddUser />
            </ProtectedRoute>
          }
        />

        
        <Route
          path="/userlist"
          element={
            <ProtectedRoute allowedRoles={["Admin", "Owner"]}>
              <UserTable />
            </ProtectedRoute>
          }
        />



        {/* ✅ Shift Form Routes */}
        <Route path="/shift-form" element={<ShiftForm />} />
        <Route path="/end-form" element={<EndShiftForm />} />
      </Routes>
    </React.Fragment>
  );
};

App.propTypes = {
  layout: PropTypes.any,
};

const mapStateToProps = (state) => {
  return {
    layout: state.Layout,
  };
};

export default connect(mapStateToProps, null)(App);
