import React from "react";
import { Link } from "react-router-dom";
import { Container, Row, Col, Button } from "reactstrap";

const Unauthorized = () => {
  return (
    <div className="my-5 py-5">
      <Container>
        <Row className="justify-content-center text-center">
          <Col md={8}>
            <h1 className="display-4 text-danger">403 - Unauthorized</h1>
            <p className="lead">
              🚫 You do not have permission to access this page.
            </p>
            <p>
              Please contact your administrator.
            </p>
            <Link to="/dashboard">
              <Button color="primary">Go to Dashboard</Button>
            </Link>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default Unauthorized;
