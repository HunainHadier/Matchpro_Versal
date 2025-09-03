
import PropTypes from "prop-types";
import React, { useEffect, useCallback, useRef } from "react";
import { Button } from "reactstrap";

// //Import Scrollbar
import SimpleBar from "simplebar-react";

// MetisMenu
import MetisMenu from "metismenujs";
import withRouter from "components/Common/withRouter";
import { Link, useLocation } from "react-router-dom";

//i18n
import { withTranslation } from "react-i18next";

const SidebarContent = props => {
  const location = useLocation();
  const ref = useRef();
  const path = location.pathname;
  const userdata = JSON.parse(localStorage.getItem("data"));

  const activateParentDropdown = useCallback((item) => {
    item.classList.add("active");
    const parent = item.parentElement;
    const parent2El = parent.childNodes[1];

    if (parent2El && parent2El.id !== "side-menu") {
      parent2El.classList.add("mm-show");
    }

    if (parent) {
      parent.classList.add("mm-active");
      const parent2 = parent.parentElement;

      if (parent2) {
        parent2.classList.add("mm-show"); // ul tag

        const parent3 = parent2.parentElement; // li tag
        if (parent3) {
          parent3.classList.add("mm-active"); // li
          parent3.childNodes[0].classList.add("mm-active"); //a
          const parent4 = parent3.parentElement; // ul
          if (parent4) {
            parent4.classList.add("mm-show"); // ul
            const parent5 = parent4.parentElement;
            if (parent5) {
              parent5.classList.add("mm-show"); // li
              parent5.childNodes[0].classList.add("mm-active"); // a tag
            }
          }
        }
      }
      scrollElement(item);
      return false;
    }
    scrollElement(item);
    return false;
  }, []);

  const removeActivation = (items) => {
    for (var i = 0; i < items.length; ++i) {
      var item = items[i];
      const parent = items[i].parentElement;

      if (item && item.classList.contains("active")) {
        item.classList.remove("active");
      }
      if (parent) {
        const parent2El =
          parent.childNodes && parent.childNodes.lenght && parent.childNodes[1]
            ? parent.childNodes[1]
            : null;
        if (parent2El && parent2El.id !== "side-menu") {
          parent2El.classList.remove("mm-show");
        }

        parent.classList.remove("mm-active");
        const parent2 = parent.parentElement;

        if (parent2) {
          parent2.classList.remove("mm-show");

          const parent3 = parent2.parentElement;
          if (parent3) {
            parent3.classList.remove("mm-active"); // li
            parent3.childNodes[0].classList.remove("mm-active");

            const parent4 = parent3.parentElement; // ul
            if (parent4) {
              parent4.classList.remove("mm-show"); // ul
              const parent5 = parent4.parentElement;
              if (parent5) {
                parent5.classList.remove("mm-show"); // li
                parent5.childNodes[0].classList.remove("mm-active"); // a tag
              }
            }
          }
        }
      }
    }
  };

  const activeMenu = useCallback(() => {
    const pathName = location.pathname;
    const fullPath = pathName;
    let matchingMenuItem = null;
    const ul = document.getElementById("side-menu");
    const items = ul.getElementsByTagName("a");
    removeActivation(items);

    for (let i = 0; i < items.length; ++i) {
      if (fullPath === items[i].pathname) {
        matchingMenuItem = items[i];
        break;
      }
    }
    if (matchingMenuItem) {
      activateParentDropdown(matchingMenuItem);
    }
  }, [path, activateParentDropdown]);





  useEffect(() => {
    const userdata = JSON.parse(localStorage.getItem("data"));



  }, []);  // Empty dependency array to run this once when the component mounts





  useEffect(() => {
    ref.current.recalculate();
  }, []);

  useEffect(() => {
    new MetisMenu("#side-menu");
    activeMenu();
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    activeMenu();
  }, [activeMenu]);

  function scrollElement(item) {
    if (item) {
      const currentPosition = item.offsetTop;
      if (currentPosition > window.innerHeight) {
        ref.current.getScrollElement().scrollTop = currentPosition - 300;
      }
    }
  }

  return (
    <React.Fragment>
      <SimpleBar style={{ maxHeight: "100%" }} ref={ref}>
        <div id="sidebar-menu">
          <ul className="metismenu list-unstyled" id="side-menu">
            <li className="menu-title">{props.t("Main")} </li>
            <li>
              <Link to="/dashboard" className="waves-effect">
                <i className="ti-home"></i>
                <span>{props.t("Dashboard")}</span>
              </Link>
            </li>
            {(userdata?.role === "Owner" ||
              userdata?.role === "Manager" ||
              userdata?.role === "Admin"
            ) && (
                <li>
                  <Link to="/#" className="has-arrow waves-effect">
                    <i className="ti-user"></i>
                    <span>{props.t("User Management")}</span>
                  </Link>
                  <ul className="sub-menu" aria-expanded="false">
                    <li>
                      <Link to="/userlist">{props.t("Users")}</Link>
                    </li>
                  </ul>
                </li>
              )}

            <li>
              <Link to="/#" className="has-arrow waves-effect">
                <i className="ti-settings"></i>
                <span>{props.t("Configurations")}</span>
              </Link>
              <ul className="sub-menu" aria-expanded="false">
                <li>
                  <Link to="/machine">{props.t("Machine")}</Link>
                </li>
                <li>
                  <Link to="/expensetype">{props.t("Expense Types")}</Link>
                </li>
                <li>
                  <Link to="/othersetting">{props.t("Settings")}</Link>
                </li>
                {(userdata?.role === "Owner" ||
                  userdata?.role === "Manager" ||
                  userdata?.role === "Admin") && (
                    <li>
                      <Link to="/shift">{props.t("Shifts")}</Link>
                    </li>
                  )}
              </ul>
            </li>

            <li className="menu-title">{props.t("Customers")} </li>
            <li>
              <Link to="/customers" className="waves-effect">
                <i className="ti-user"></i>
                <span>{props.t("Manage Customer")}</span>
              </Link>
            </li>


            <li>
              <Link to="/match" className="waves-effect">
                <i class="ti-money"></i>
                <span>{props.t("Match Points")}</span>
              </Link>
            </li>

            <li>
              <Link to="/ticketout" className="waves-effect">
                <i class="ti-files"></i>
                <span>{props.t("Ticket Outs")}</span>
              </Link>
            </li>
            {/* <li>
              <Link to="/#" className="has-arrow waves-effect">
                <i class="ti-cup"></i>
                <span>{props.t("Promotions")}</span>
              </Link>
              <ul className="sub-menu" aria-expanded="false">
                <li>
                  <Link to="/raffle-table">{props.t("Raffle")}</Link>
                </li>
                <li>
                  <Link to="/drawing-table">{props.t("Drawings")}</Link>
                </li>
                <li>
                  <Link to="/bonus-table">{props.t("Bonus")}</Link>
                </li>
              </ul>
            </li> */}
            <li className="menu-title">{props.t("Accounts")} </li>
            <li>
              <Link to="/#" className="has-arrow waves-effect">
                <i className="ti-receipt"></i>
                <span>{props.t("Deposit")}</span>
              </Link>
              <ul className="sub-menu" aria-expanded="false">
                <li>
                  <Link to="/bank">{props.t("Bank")}</Link>
                </li>
                <li>
                  <Link to="/pull">{props.t("Pulls")}</Link>
                </li>
              </ul>
            </li>

            <li>
              <Link to="/expense" className="waves-effect">
                <i className="ti-folder"></i>
                <span>{props.t("Expense")}</span>
              </Link>
            </li>

            <li>
              <Link to="/reading" className="waves-effect">
                <i class="ti-book"></i>
                <span>{props.t("Machine Readings")}</span>
              </Link>
            </li>

            <li className="menu-title">{props.t("Reports")} </li>



            {/* <li>
              <Link to="/report-table" className="waves-effect" style={{ fontSize: "15px", whiteSpace: 'nowrap' }}>
                <i class="ti-stats-up"></i>
                <span>{props.t("P&L Statments")}</span>
              </Link>
            </li> */}

            {/* <li>
              <Link to="/employee-table" className="waves-effect" style={{ fontSize: "15px", whiteSpace: 'nowrap' }}>
                <i className="ti-bar-chart-alt"></i>
                <span>{props.t("Employee Shifts Summary")}</span>
              </Link>
            </li> */}


            <li>
              <Link to="/pointreport" className="waves-effect" style={{ fontSize: "15px", whiteSpace: 'nowrap' }}>
                <i class="ti-bar-chart-alt"></i>
                <span>{props.t("Match Points Reports")}</span>
              </Link>
            </li>

            <li>
              <Link to="/monthend" className="waves-effect" style={{ fontSize: "15px", whiteSpace: 'nowrap' }}>
                <i class="fas fa-calendar-alt"></i>

                <span>{props.t("Month-End")}</span>
              </Link>
            </li>
            {/* <li>
              <Link to="/ticket-table" className="waves-effect" style={{ fontSize: "14px", whiteSpace: 'nowrap' }}>
                <i class="ti-bar-chart-alt"></i>
                <span>{props.t("Ticket Outs And Promotions")}</span>
              </Link>
            </li> */}


            {/* <li>
              <Link
                to="https://support.inovextech.com/"
                className="waves-effect flex justify-center items-center min-h-screen p-4"
                style={{ fontSize: "15px", whiteSpace: 'nowrap' }}
              >
                <i class="fas fa-headset"></i>
                <span className="bg-white text-black font-medium text-2xl py-2 px-4 rounded-lg shadow-md">
                  {props.t(" Support and Help")}
                </span>
              </Link>
            </li> */}
            <li>
              <a
                href="https://support.inovextech.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="waves-effect flex justify-center items-center min-h-screen p-4"
                style={{ fontSize: "15px", whiteSpace: 'nowrap' }}
              >
                <i className="fas fa-headset"></i>
                <span className="bg-white text-black font-medium text-2xl py-2 px-4 rounded-lg shadow-md">
                  {props.t(" Support and Help")}
                </span>
              </a>
            </li>


          </ul>
          {/* <div className="flex justify-center items-center min-h-screen p-4">
            <Button type="submit" className="bg-gradient-to-b from-white  text-black font-medium text-2xl py-2 px-4 rounded-lg shadow-md border border-gray-400">
              Support and Help
            </Button>
          </div> */}
        </div>
      </SimpleBar>
    </React.Fragment>
  );
};

SidebarContent.propTypes = {
  location: PropTypes.object,
  t: PropTypes.any,
};

export default withRouter(withTranslation()(SidebarContent));