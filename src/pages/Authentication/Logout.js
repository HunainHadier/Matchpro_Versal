import PropTypes from 'prop-types';
import React, { useEffect } from "react";
import withRouter from 'components/Common/withRouter';

import { logoutUser } from "../../store/actions";
// Redux
import { useDispatch } from "react-redux";
import { useNavigate } from 'react-router-dom';

const Logout = (props) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  useEffect(() => {
    
    localStorage.removeItem("data");
    localStorage.logoutUser("data");

    
    // dispatch(logoutUser(navigate));

    
    navigate("/login");
  }, [dispatch, navigate]);

  return <div>Logging out...</div>;
};

Logout.propTypes = {
  history: PropTypes.object
};

export default withRouter(Logout);
