import React from "react";
import { Container, Row, Col } from "reactstrap";

const Footer = () => {
  return (
    <React.Fragment>
      <footer
        className="footer"
        style={{
          backgroundColor: "#f8f9fa",
          padding: "10px 0",
          borderTop: "1px solid #dee2e6",
          color: "#6c757d",
          fontSize: "14px",
          marginTop: "auto",
        }}
      >
        <Container fluid={true}>
          <Row className="align-items-center">
            <Col className="text-end">
              © {new Date().getFullYear()} <strong>Inovex Technology</strong> |{" "}
              <a
                href="https://www.inovextech.com/products/myplays/terms-and-conditions"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "#6c757d", textDecoration: "none" }}
              >
                Terms & Conditions
              </a>
            </Col>
          </Row>
        </Container>

      </footer>
    </React.Fragment>
  );
};

export default Footer;
