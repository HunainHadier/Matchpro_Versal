import PropTypes from 'prop-types';
import React, { use, useEffect, useState } from "react";
import { connect } from "react-redux";
import {
  Form,
  Input,
  Button,
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter
} from "reactstrap";
import { Dropdown } from "reactstrap";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useDispatch } from "react-redux";
import { useAuth } from "../../store/auth";
import MyPlaysLogo from '../../assets/images/MyPlaysLogoWhite-01.svg';
import MyPlaysLogoOnly from '../../assets/images/myplaylogoonly.png';

import ProfileMenu from "../CommonForBoth/TopbarDropdown/ProfileMenu";
import logodarkImg from "../../assets/images/logo-dark.png";
import logosmImg from "../../assets/images/logo-sm.png";
import logolightImg from "../../assets/images/logo-light.png";
import { withTranslation } from "react-i18next";

import {
  showRightSidebarAction,
  toggleLeftmenu,
  changeSidebarType
} from "../../store/actions";
import { set } from 'lodash';

const Header = (props) => {
  const location = useLocation();
  const navigate = useNavigate();
  const BASE_URL = process.env.REACT_APP_BASE_URL;
  const dispatch = useDispatch();
  const { authorizationToken, clientId, locationId, } = useAuth();

  const [search, setSearch] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [rfidCode, setRfidCode] = useState("");
  const [formError, setFormError] = useState(null);
  const [showQR, setShowQR] = useState(false);
  const [apiError, setApiError] = useState("");
  const [scanningRfid, setScanningRfid] = useState(false);
  const [nfcData, setNfcData] = useState();
  const [error, setError] = useState(null);
  

  const [isShiftStarted, setIsShiftStarted] = useState(() => {
    return localStorage.getItem("shiftStatus") === "started";
  });

  useEffect(() => {
    if (nfcData) {
      // TODO: Process the NFC data here
      // Check-in user with the id contained in nfcData
      console.log("NFC Data:", nfcData);
    }
  }, [nfcData]);

  useEffect(() => {
    const stored = localStorage.getItem("shiftStatus") === "started";
    setIsShiftStarted(stored);
  }, [location]); // added dependency to update on navigation

  useEffect(() => {
    // Check if NFC is available in the current browser
    if (!('NFC' in window)) {
      console.log('Web NFC is not supported in this browser.');
      return;
    }
    console.log('Web NFC is supported in this browser.');
  }, []);

  const toggleModal = () => {
    setModalOpen(!modalOpen);
    setShowQR(false);
    setPhoneNumber("");
    setFormError("");
    setRfidCode("");
  };

  const toggleFullscreen = () => {
    if (
      !document.fullscreenElement &&
      !document.mozFullScreenElement &&
      !document.webkitFullscreenElement
    ) {
      if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen();
      } else if (document.documentElement.mozRequestFullScreen) {
        document.documentElement.mozRequestFullScreen();
      } else if (document.documentElement.webkitRequestFullscreen) {
        document.documentElement.webkitRequestFullscreen(Element.ALLOW_KEYBOARD_INPUT);
      }
    } else {
      if (document.cancelFullScreen) {
        document.cancelFullScreen();
      } else if (document.mozCancelFullScreen) {
        document.mozCancelFullScreen();
      } else if (document.webkitCancelFullScreen) {
        document.webkitCancelFullScreen();
      }
    }
  };

  const handleValidation = () => {
    if (!phoneNumber || phoneNumber.trim().length < 10 || !/^\d+$/.test(phoneNumber.trim())) {
      setFormError("Please provide a valid phone number.");
      return false;
    }
    setFormError("");
    return true;
  };

  const verifyAndFetchCustomerByPhone = async (phoneNumber) => {
    try {
      const response = await fetch(`${BASE_URL}/VerifyAndFetchCustomerByPhone`, {
        method: 'POST',
        headers: {
          Authorization: authorizationToken,
          'Content-Type': 'application/json',
          clientId,
          locationId,
        },
        body: JSON.stringify({ phoneNumber }),
      });

      if (response.ok) {
        const data = await response.json();
        return data.isVerified ? data.customerData : null;
      } else {
        console.error("Error: ", response.statusText);
        return null;
      }
    } catch (error) {
      console.error("Error verifying phone number", error);
      return null;
    }
  };

  const fetchCustomerFromNfc = async (nfcid) => {
    try {
      const response = await fetch(`${BASE_URL}/VerifyAndFetchCustomerByNfc`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: authorizationToken,
          clientId,
          locationId,
          userId,
        },
        body: JSON.stringify({ nfcId: nfcid }),
      });

      if (response.ok) {
        const data = await response.json();

        if (data && data.id) {
          // ✅ Navigate to verify-customer page
          navigate("/verifycustomer", {
            state: {
              id: data.id,
              firstname: data.firstname,
              lastname: data.lastname,
              phoneNumber: data.phone,
              age: data.dob,
              address: data.address,
              city: data.city,
              state: data.state,
              zip: data.zip,
              isActive: data.isActive,
              comment: data.comment,
              photo: data.photo,
            },
          });

          toast.success("Customer loaded successfully");
        } else {
          toast.error("Customer not found");
        }
      } else {
        toast.error("Failed to fetch customer");
      }
    } catch (error) {
      console.error("Fetch error:", error);
      toast.error("Something went wrong while fetching customer");
    }
  };
  const handleScanRfid = async () => {
    setScanningRfid(true);
    setError(null);

    try {
      if (!("NDEFReader" in window)) {
        setError("Web NFC is not supported in this browser.");
        setScanningRfid(false);
        return;
      }

      const ndef = new NDEFReader();
      await ndef.scan();
      console.log("NFC scan started, tap a tag...");

      // Event listener for NFC reading
      ndef.addEventListener("reading", async ({ message, serialNumber }) => {
        console.log("NFC Tag read:", { message, serialNumber });
        setScanningRfid(false);

        // Convert serialNumber to integer
        let hexaCode = serialNumber.replace(/:/g, "");
        const nfcIdInt = parseInt(hexaCode, 16);

        if (!isNaN(nfcIdInt)) {
          setNfcData(nfcIdInt); // optional: if you want to display it
          setFormData((prev) => ({ ...prev, nfcid: nfcIdInt })); // optional

          // ✅ Call the API automatically
          await fetchCustomerFromNfc(nfcIdInt);
        } else {
          setError("Invalid NFC Serial Number.");
        }
      });

      ndef.onreadingerror = () => {
        console.error("Error reading NFC tag");
        setError("Error reading NFC tag. Please try again.");
        setScanningRfid(false);
      };
    } catch (err) {
      console.error("Error initializing NFC reader:", err);
      setError("Error reading NFC tag. Make sure NFC is enabled and page is HTTPS.");
      setScanningRfid(false);
    }
  };

  const handleCheckIn = async () => {
    if (!handleValidation()) return;

    try {
      const customer = await verifyAndFetchCustomerByPhone(phoneNumber);
      if (customer) {
        navigate("/verifycustomer", {
          state: {
            id: customer.id,
            firstname: customer.firstname,
            lastname: customer.lastname,
            phoneNumber: customer.phone,
            age: customer.dob,
            address: customer.address,
            city: customer.city,
            state: customer.state,
            zip: customer.zip,
            isActive: customer.isActive,
            comment: customer.comment,
            photo: customer.photo,
          },
        });
        setModalOpen(false);
        setFormError(null);
      } else {
        setFormError("Customer not found with the provided phone number.");
      }
    } catch (error) {
      console.error("Check-in failed:", error);
      setFormError("An error occurred during check-in. Please try again.");
    }
  };

  const handleShiftToggle = () => {
    const now = new Date();
    const currentTime = now.toLocaleTimeString("en-GB");

    if (isShiftStarted) {
      // Navigate to end shift form (and set status in that form)
      navigate("/endform", {
        state: {
          endingTime: currentTime,
        },
      });
    } else {
      // Just navigate, don't set shift status here
      navigate("/shiftform", {
        state: {
          startingTime: currentTime,
        },
      });
    }
  };

  const handleMenuToggle = () => {
    dispatch(toggleLeftmenu());
  };

  function tToggle() {
    const body = document.body;
    if (window.screen.width <= 992) {
      body.classList.toggle("sidebar-enable");
    } else {
      body.classList.toggle("vertical-collpsed");
      body.classList.toggle("sidebar-enable");
    }
  }

  return (
    <React.Fragment>
      <header id="page-topbar">
        <div className="navbar-header">
          <div className="d-flex align-items-center">
            <div className="navbar-brand-box" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60px' }}>
              <Link to="/" className="logo logo-dark">
                <span className="logo-xl">
                  <img src={MyPlaysLogo} alt="" height="40" style={{ marginTop: '8px' }} />
                </span>
                <span className="logo-lg">
                  <img src={MyPlaysLogo} alt="" height="30" style={{ marginTop: '8px' }} />
                </span>
              </Link>
              <Link to="/" className="logo logo-light">
                <span className="logo-sm">
                  <img src={MyPlaysLogo} alt="" height="70" style={{ margin: '0', padding: '0' }} />
                </span>
                <span className="logo-lg">
                  <img src={MyPlaysLogo} alt="" height="140" style={{ marginTop: '35px' }} />
                </span>
              </Link>
            </div>

            {/* <div className="navbar-brand-box" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60px' }}>
              <Link to="/" className="logo logo-light">
                <span className="logo-md">
                  <img src={MyPlaysLogo} alt="" height="70" style={{ margin: '0', padding: '0' }} />
                </span>
                <span className="logo-lg">
                  <img src={MyPlaysLogo} alt="" height="140" style={{ marginTop: '35px' }} />
                </span>
              </Link>
            </div> */}

            <button
              type="button"
              className="btn btn-sm px-4 font-size-24 header-item waves-effect"
              id="vertical-menu-btn"
              onClick={tToggle}
            >
              <i className="mdi mdi-menu fs-4"></i>
            </button>

            <Button
              color={isShiftStarted ? "danger" : "primary"}
              onClick={handleShiftToggle}
              className="me-2 ms-3"
              style={{
                minWidth: "100px",
                padding: "6px 16px",
                fontSize: window.innerWidth < 576 ? "0.85rem" : "0.95rem",
                lineHeight: "1.5",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <span className="d-none d-sm-inline">
                {isShiftStarted ? "End Shift" : "Start Shift"}
              </span>
              <span className="d-inline d-sm-none" style={{ fontSize: "0.85rem" }}>
                {isShiftStarted ? "End" : "Start"}
              </span>
            </Button>

            <Button
              color="primary"
              onClick={toggleModal}
              className="me-2"
              style={{
                minWidth: "100px",
                padding: "6px 16px",
                fontSize: window.innerWidth < 576 ? "0.85rem" : "0.95rem",
                lineHeight: "1.5",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <span className="d-none d-sm-inline">New Check In</span>
              <span className="d-inline d-sm-none" style={{ fontSize: "0.85rem" }}>
                Check In
              </span>
            </Button>

          </div>

          <div className="d-flex justify-content-end align-items-center">
            <Dropdown
              className="d-inline-block d-lg-none ms-2"
              onClick={() => setSearch(!search)}
              type="button"
            />

            <div className="dropdown d-none d-lg-inline-block">
              <button
                type="button"
                onClick={toggleFullscreen}
                className="btn header-item noti-icon waves-effect"
                data-toggle="fullscreen"
              >
                <i className="mdi mdi-fullscreen"></i>
              </button>
            </div>

            <ProfileMenu />
          </div>
        </div>
      </header>

      <Modal isOpen={modalOpen} toggle={toggleModal}>
        <ModalHeader toggle={toggleModal}>Verify</ModalHeader>
        <ModalBody>
          <Form>
            <div className="form-group">
              <label>Phone Number</label>
              <Input
                type="text"
                value={phoneNumber}
                maxLength="10"
                onChange={(e) => {
                  const value = e.target.value;
                  // Allow only digits
                  if (/^\d*$/.test(value)) {
                    setPhoneNumber(value);
                    setFormError(""); // clear error while typing
                  }
                }}
                placeholder="Enter your 10-digit phone number"
              />
              {formError && <p className="text-danger">{formError}</p>}
            </div>

            <div className="form-group mt-3">
              <label>Scan Your RFID</label>
              <div className="d-flex align-items-center">
                <Button color="info" onClick={handleScanRfid}>
                  {scanningRfid ? "Scanning..." : "Scan RFID"}
                </Button>
              </div>
            </div>

            <ModalFooter>
              <Button color="primary" onClick={handleCheckIn}>
                Submit
              </Button>
              <Button color="secondary" onClick={toggleModal}>
                Cancel
              </Button>
            </ModalFooter>
          </Form>
        </ModalBody>
      </Modal>
    </React.Fragment>
  );
};

Header.propTypes = {
  showRightSidebarAction: PropTypes.func,
  showRightSidebar: PropTypes.bool,
  toggleLeftmenu: PropTypes.func,
  changeSidebarType: PropTypes.func,
  t: PropTypes.any,
};

export default connect(
  (state) => ({
    showRightSidebar: state.Layout.showRightSidebar,
  }),
  { showRightSidebarAction, toggleLeftmenu, changeSidebarType }
)(withTranslation()(Header));