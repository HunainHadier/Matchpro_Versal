import React, { useState, useEffect } from "react";
import PropTypes from 'prop-types';
import { useNavigate } from "react-router-dom";
import {
  Dropdown,
  DropdownToggle,
  DropdownMenu,
  DropdownItem,
} from "reactstrap";

// i18n
import { withTranslation } from "react-i18next";
// Redux
import { connect } from "react-redux";
import withRouter from "components/Common/withRouter";

// Default image
import user1 from "../../../assets/images/users/userprofile.jpg";

const ProfileMenu = (props) => {
  const [menu, setMenu] = useState(false);
  const [username, setUsername] = useState("Admin");
  const [photo, setPhoto] = useState(null); // ✅ state for photo
  const navigate = useNavigate();

  useEffect(() => {
    const dataString = localStorage.getItem("data");
    if (dataString) {
      try {
        const obj = JSON.parse(dataString);
        setUsername(obj.username || obj.displayName || "Admin");
        setPhoto(obj.photo); // ✅ store photo in state
        console.log("Photo data:", obj.photo); // Debug
      } catch (error) {
        console.error("Invalid JSON in localStorage", error);
      }
    }
  }, [props.success]);

  const handleLogout = (event) => {
    event.preventDefault();
    localStorage.removeItem("data");
    navigate("/login");
  };

  return (
    <React.Fragment>
      <Dropdown isOpen={menu} toggle={() => setMenu(!menu)} className="d-inline-block">
        <DropdownToggle
          className="btn header-item waves-effect"
          id="page-header-user-dropdown"
          tag="button"
        >
          <img
            className="rounded-circle header-profile-user"
            src={photo ? photo : user1}
            alt="Header Avatar"
            style={{ width: "40px", height: "40px", objectFit: "cover" }}
          />
        </DropdownToggle>

        <DropdownMenu className="dropdown-menu-end">
          <DropdownItem tag="a" href="/profile">
            <i className="mdi mdi-account-circle font-size-17 align-middle me-1" />
            {props.t("Profile")}
          </DropdownItem>
          <DropdownItem tag="a" href="/logout" onClick={handleLogout}>
            <i className="mdi mdi-lock-open-outline font-size-17 align-middle me-1" />
            {props.t("logout")}
          </DropdownItem>
        </DropdownMenu>
      </Dropdown>
    </React.Fragment>
  );
};

ProfileMenu.propTypes = {
  success: PropTypes.any,
  t: PropTypes.func.isRequired,
};

const mapStateToProps = (state) => {
  const { success } = state.Profile;
  return { success };
};

export default withRouter(connect(mapStateToProps, {})(withTranslation()(ProfileMenu)));
