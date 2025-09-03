import React, { useState, useEffect } from "react";
import { Container, Row, Col, Card, CardBody } from "reactstrap";
import { useAuth } from "store/auth";
import Loader from "../../components/Common/loader";
import { useNavigate } from "react-router-dom"; // ✅ Import useNavigate
// import images
import servicesIcon1 from "../../assets/images/services-icon/01.png";
import servicesIcon2 from "../../assets/images/services-icon/02.png";
import servicesIcon3 from "../../assets/images/services-icon/03.png";

const Dashboard = () => {
  document.title = "Dashboard | MyPlays";

  const BASE_URL = process.env.REACT_APP_BASE_URL;
  const { authorizationToken, clientId, locationId } = useAuth();
  const navigate = useNavigate(); // ✅ initialize

  const [loading, setLoading] = useState(true);
  const [totalCheckedIn, setTotalCheckedIn] = useState(0);
  const [totalMatchPoints, setTotalMatchPoints] = useState(0);
  const [totalTicketOutPoints, setTotalTicketOutPoints] = useState(0);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        fetchCheckedInCount(),
        fetchMatchPoints(),
        fetchTicketOutPoints(),
      ]);
    } catch (error) {
      console.error("Dashboard error:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCheckedInCount = async () => {
    try {
      const response = await fetch(`${BASE_URL}/TotalCustomersCheckeIn`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: authorizationToken,
          clientId,
          locationId,
        },
      });

      if (response.ok) {
        const result = await response.json();
        setTotalCheckedIn(result.verifiedCustomerCount || 0);
      }
    } catch (err) {
      console.error("Error fetching checked-in count:", err);
    }
  };

  const fetchMatchPoints = async () => {
    try {
      const response = await fetch(`${BASE_URL}/GetMatchPointCount`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: authorizationToken,
          clientId,
          locationId,
        },
      });

      if (response.ok) {
        const result = await response.json();
        setTotalMatchPoints(result.totalPoints || 0);
      }
    } catch (err) {
      console.error("Error fetching match points:", err);
    }
  };

  const fetchTicketOutPoints = async () => {
    try {
      const response = await fetch(`${BASE_URL}/GetTicketOutCount`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: authorizationToken,
          clientId,
          locationId,
        },
      });

      if (response.ok) {
        const result = await response.json();
        setTotalTicketOutPoints(result.totalPoints || 0);
      }
    } catch (err) {
      console.error("Error fetching ticket out points:", err);
    }
  };

  return (
    <div className="page-content">
      <Container fluid>
        <div className="page-title-box">
          <Row className="align-items-center">
            <Col>
              <h3 className="mb-3">Dashboard</h3>
              <p className="text-muted">Welcome to MyPlays Dashboard</p>
            </Col>
          </Row>
        </div>


        {loading ? (
          <Loader />
        ) : (
          <Row>
            {/* Customers Checked-In Card (no navigation) */}
            <Col xl={4} md={6}>
              <Card className="mini-stat bg-primary text-white">
                <CardBody>
                  <div className="mb-4">
                    <div className="float-start mini-stat-img me-4">
                      <img src={servicesIcon1} alt="" />
                    </div>
                    <h5 className="font-size-16 text-uppercase mt-0 text-white-50">
                      Customers Checked-In
                    </h5>
                    <h4 className="fw-medium font-size-24">
                      {totalCheckedIn}
                      <i className="mdi mdi-account-check-outline text-success ms-2"></i>
                    </h4>
                    {/* <div className="mini-stat-label bg-success">
                      <p className="mb-0">Customers</p>
                    </div> */}
                  </div>
                  <div className="pt-2">
                    <p className="text-white-50 mb-0 mt-1">Today</p>
                  </div>
                </CardBody>
              </Card>
            </Col>

            {/* Match Points Card with Click Navigation */}
            <Col xl={4} md={6}>
              <Card
                className="mini-stat bg-primary text-white"
                style={{ cursor: "pointer" }}
                onClick={() => navigate("/match")} // ✅ Navigate on click
              >
                <CardBody>
                  <div className="mb-4">
                    <div className="float-start mini-stat-img me-4">
                      <img src={servicesIcon2} alt="" />
                    </div>
                    <h5 className="font-size-16 text-uppercase mt-0 text-white-50">
                      Match Points
                    </h5>
                    <h4 className="fw-medium font-size-24">
                      {totalMatchPoints}
                      <i className="mdi mdi-arrow-up-bold text-warning ms-2"></i>
                    </h4>
                    {/* <div className="mini-stat-label bg-info">
                      <p className="mb-0">+ Match</p>
                    </div> */}
                  </div>
                  <div className="pt-2">
                    <p className="text-white-50 mb-0 mt-1">Today</p>
                  </div>
                </CardBody>
              </Card>
            </Col>

            {/* Ticket Out Points Card with Click Navigation */}
            <Col xl={4} md={6}>
              <Card
                className="mini-stat bg-primary text-white"
                style={{ cursor: "pointer" }}
                onClick={() => navigate("/ticketout")} // ✅ Navigate on click
              >
                <CardBody>
                  <div className="mb-4">
                    <div className="float-start mini-stat-img me-4">
                      <img src={servicesIcon3} alt="" />
                    </div>
                    <h5 className="font-size-16 text-uppercase mt-0 text-white-50">
                      Ticket Out Points
                    </h5>
                    <h4 className="fw-medium font-size-24">
                      {totalTicketOutPoints}
                      <i className="mdi mdi-arrow-up-bold text-warning ms-2"></i>
                    </h4>
                    {/* <div className="mini-stat-label bg-warning">
                      <p className="mb-0">+ Ticket</p>
                    </div> */}
                  </div>
                  <div className="pt-2">
                    <p className="text-white-50 mb-0 mt-1">Today</p>
                  </div>
                </CardBody>
              </Card>
            </Col>
          </Row>
        )}
      </Container>
    </div>
  );
};

export default Dashboard;
