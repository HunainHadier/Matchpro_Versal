import PropTypes from "prop-types";
import React, { useState } from "react";

import {
  Row,
  Col,
  CardBody,
  Card,
  Container,
  Label,
  Form,
  Input,
  FormFeedback,
  Modal,
  ModalHeader,
  ModalBody
} from "reactstrap";
import { connect } from "react-redux";
import { Link } from "react-router-dom";
import withRouter from "components/Common/withRouter";

// Formik & Yup
import * as Yup from "yup";
import { useFormik } from "formik";

// Actions
import { loginUser, apiError } from "../../store/actions";

// Import Images
import logoSm from "../../assets/images/MyPlaysLogoColor-01.png";

const Login = (props) => {
  const [loading, setLoading] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);

  const validation = useFormik({
    enableReinitialize: true,
    initialValues: { username: "", password: "" },
    validationSchema: Yup.object({
      username: Yup.string().required("Please enter your username"),
      password: Yup.string().required("Please enter your password"),
    }),
    onSubmit: async (values, { setSubmitting }) => {
      setLoading(true);
      try {
        const response = await fetch(`${process.env.REACT_APP_BASE_URL}/AuthenticateUser`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(values),
        });

        if (response.ok) {
          const data = await response.json();

          localStorage.setItem("isAuthenticated", "true");
          localStorage.setItem("data", JSON.stringify(data));

          setTimeout(() => {
            window.location.href = "/dashboard";
          }, 2000);
        } else {
          setShowErrorModal(true);
          setLoading(false);
        }
      } catch (error) {
        alert("Something went wrong! Please try again.");
        setLoading(false);
      }
      setSubmitting(false);
    },
  });

  document.title = "Login | MyPlays";

  return (
    <React.Fragment>
      {/* Wrapper with background image and overlay */}
      <div style={{ position: "relative", minHeight: "100vh" }}>
        {/* Background Image */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            height: "100%",
            width: "100%",
            backgroundImage: 'url("/custom-login-bg.svg")', // Put this image in public folder
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
            zIndex: 1,
          }}
        />

        {/* Overlay */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            height: "100%",
            width: "100%",
            backgroundColor: "rgba(0, 0, 0, 0.1)", // opacity overlay
            zIndex: 2,
          }}
        />

        {/* Form Content */}
        <div
          style={{
            position: "relative",
            zIndex: 3,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            minHeight: "100vh",
          }}
        >
          <Container className="min-vh-100 d-flex align-items-center justify-content-center">
            <Row className="justify-content-center w-100">
              <Col md={8} lg={6} xl={4}>
                <Card className="overflow-hidden shadow-lg rounded border-0">
            
                  <div
                    className="bg-white text-black text-center py-3 px-3"  // py-4 se py-3 kiya
                    style={{ minHeight: "auto" }}  
                  >
                    <Link to="/" className="logo logo-admin d-inline-block mb-3">
                      <img
                        src={logoSm}
                        height="140"
                        alt="logo"
                        style={{ maxWidth: "100%" }}
                      />
                    </Link>

                    <h5 className="text-black font-weight-bold mb-1">Welcome Back!</h5>
                    <p
                      className="text-muted mb-1"  
                      style={{ fontSize: "16px", letterSpacing: "0.02em" }}
                    >
                      Sign in to continue to MyPlays.
                    </p>
                  </div>

                  <CardBody className="p-4">
                    <Form className="mt-0" onSubmit={validation.handleSubmit}> 
                      <div className="mb-4">
                        <Label className="form-label fw-semibold" htmlFor="username">
                          Username
                        </Label> 
                        <Input
                          name="username"
                          type="text"
                          id="username"
                          placeholder="Enter Username"
                          onChange={validation.handleChange}
                          onBlur={validation.handleBlur}
                          value={validation.values.username}
                          invalid={
                            validation.touched.username &&
                            Boolean(validation.errors.username)
                          }
                          className="shadow-sm"
                        />
                        {validation.touched.username && validation.errors.username ? (
                          <FormFeedback>{validation.errors.username}</FormFeedback>
                        ) : null}
                      </div>

                      <div className="mb-5">
                        <Label className="form-label fw-semibold" htmlFor="password">
                          Password
                        </Label>
                        <Input
                          name="password"
                          type="password"
                          id="password"
                          placeholder="Enter Password"
                          onChange={validation.handleChange}
                          onBlur={validation.handleBlur}
                          value={validation.values.password}
                          invalid={
                            validation.touched.password &&
                            Boolean(validation.errors.password)
                          }
                          className="shadow-sm"
                        />
                        {validation.touched.password && validation.errors.password ? (
                          <FormFeedback>{validation.errors.password}</FormFeedback>
                        ) : null}
                      </div>

                      <div className="d-flex flex-column align-items-center">
                        <button
                          className="btn btn-primary w-100 py-2 fs-5"
                          type="submit"
                          disabled={validation.isSubmitting || loading}
                        >
                          {loading ? "Logging in..." : "Log In"}
                        </button>

                        <Link
                          to="/forgot-password"
                          className="mt-3 text-decoration-none text-muted"
                          style={{ fontSize: "14px" }}
                        >
                          <i className="mdi mdi-lock me-1"></i> Forgot your password?
                        </Link>
                      </div>
                    </Form>
                  </CardBody>
                </Card>
              </Col>
            </Row>
          </Container>

        </div>

        {/* <Modal isOpen={showErrorModal} toggle={() => setShowErrorModal(false)}>
          <ModalHeader toggle={() => setShowErrorModal(false)}>Login Failed</ModalHeader>
          <ModalBody>
            Invalid username or password. Please try again.
          </ModalBody>
        </Modal> */}
      </div>
    </React.Fragment>
  );
};

const mapStateToProps = (state) => ({ error: state.Login.error });

export default withRouter(connect(mapStateToProps, { loginUser, apiError })(Login));

Login.propTypes = {
  error: PropTypes.any,
  history: PropTypes.object,
  loginUser: PropTypes.func,
};
