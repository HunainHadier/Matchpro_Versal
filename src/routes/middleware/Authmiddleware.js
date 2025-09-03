// import React from "react";
// import { Navigate } from "react-router-dom";
// import { useSelector } from "react-redux";
// import VerticalLayout from "components/VerticalLayout";
// import HorizontalLayout from "components/HorizontalLayout";

// import { layoutTypes } from "../../constants/layout";

// const Authmiddleware = ({ children }) => {
//   const { layoutType } = useSelector(state => ({
//     layoutType: state.Layout.layoutType,
//   }));

//   const getLayout = (layoutType) => {
//     switch (layoutType) {
//       case layoutTypes.HORIZONTAL:
//         return HorizontalLayout;
//       default:
//         return VerticalLayout;
//     }
//   };

//   const Layout = getLayout(layoutType);
//   const isAuthenticated = localStorage.getItem("data");

//   if (!isAuthenticated) {
//     return <Navigate to="/login" replace />;
//   }

//   return <Layout>{children}</Layout>;
// };

// export default Authmiddleware;



import React from "react";
import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import VerticalLayout from "components/VerticalLayout";
import HorizontalLayout from "components/HorizontalLayout";

import { layoutTypes } from "../../constants/layout";

const Authmiddleware = ({ children }) => {
  const { layoutType } = useSelector(state => ({
    layoutType: state.Layout.layoutType,
  }));

  const getLayout = (layoutType) => {
    switch (layoutType) {
      case layoutTypes.HORIZONTAL:
        return HorizontalLayout;
      default:
        return VerticalLayout;
    }
  };

  const Layout = getLayout(layoutType);
  const isAuthenticated = localStorage.getItem("data");

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Layout>{children}</Layout>;
};

export default Authmiddleware;
