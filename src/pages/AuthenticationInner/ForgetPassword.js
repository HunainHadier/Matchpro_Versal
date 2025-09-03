import React, { useState } from "react";
import { Row, Col, CardBody, Card, Container, Label, Input, Form, FormFeedback, Alert } from "reactstrap";
import { Link, useNavigate } from "react-router-dom";

import logoSm from "../../assets/images/logo-sm.png";

import * as Yup from "yup";
import { useFormik } from "formik";

const ForgetPasswordPage = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1: enter email, 2: enter reset code + password
  const [email, setEmail] = useState(""); // store email after step 1

  const [message, setMessage] = useState({ type: "", text: "" });

  // Step 1 Formik for email input
  const emailFormik = useFormik({
    initialValues: { email: "" },
    validationSchema: Yup.object({
      email: Yup.string().email("Invalid email address").required("Email is required"),
    }),
    onSubmit: async (values, { setSubmitting }) => {
      setMessage({ type: "", text: "" });
      try {
        const response = await fetch(`${process.env.REACT_APP_BASE_URL}/GenerateResetOtp`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: values.email }),
        });

        if (response.ok) {
          const data = await response.json();
          setEmail(values.email);
          setMessage({ type: "success", text: `OTP sent to ${values.email}.` });
          setStep(2);
        } else {
          const errorText = await response.text();
          setMessage({ type: "danger", text: `Failed to send OTP: ${errorText || response.statusText}` });
        }
      } catch (error) {
        setMessage({ type: "danger", text: "Something went wrong. Please try again." });
      }
      setSubmitting(false);
    },
  });

  // Step 2 Formik for reset code and new password
  const resetFormik = useFormik({
    initialValues: { resetCode: "", newPassword: "" },
    validationSchema: Yup.object({
      resetCode: Yup.string().required("Reset code is required"),
      newPassword: Yup.string().min(5, "Password must be at least 5 characters").required("New password is required"),
    }),
    onSubmit: async (values, { setSubmitting, resetForm }) => {
      setMessage({ type: "", text: "" });
      try {
        const response = await fetch(`${process.env.REACT_APP_BASE_URL}/ResetPassword`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: email, // pass the email from step 1 here
            resetCode: values.resetCode,
            newPassword: values.newPassword,
          }),
        });

        if (response.ok) {
          setMessage({ type: "success", text: "Password reset successfully! You can now login." });
           navigate("/login");
          resetForm();
          setStep(1);
          emailFormik.resetForm();
        } else {
          const errorText = await response.text();
          setMessage({ type: "danger", text: `Reset failed: ${errorText || response.statusText}` });
        }
      } catch (error) {
        setMessage({ type: "danger", text: "Something went wrong. Please try again." });
      }
      setSubmitting(false);
    },
  });

  return (
    <React.Fragment>
      
      <div className="account-pages my-5 pt-5">
        <Container>
          <Row className="justify-content-center">
            <Col md={8} lg={6} xl={4}>
              <Card className="overflow-hidden">
                <div className="bg-primary">
                  <div className="text-primary text-center p-4">
                    <h5 className="text-white font-size-20 p-2">Forget Password</h5>
                    <Link to="/index" className="logo logo-admin">
                      <img src={logoSm} height="24" alt="logo" />
                    </Link>
                  </div>
                </div>
                <CardBody className="p-4">
                  <div className="p-3">

                    {message.text && (
                      <Alert color={message.type || "info"}>{message.text}</Alert>
                    )}

                    {step === 1 && (
                      <Form onSubmit={emailFormik.handleSubmit} noValidate>
                        <div className="mb-3">
                          <Label className="form-label" htmlFor="email">Email</Label>
                          <Input
                            type="email"
                            id="email"
                            name="email"
                            placeholder="Enter email"
                            onChange={emailFormik.handleChange}
                            onBlur={emailFormik.handleBlur}
                            value={emailFormik.values.email}
                            invalid={emailFormik.touched.email && !!emailFormik.errors.email}
                          />
                          {emailFormik.touched.email && emailFormik.errors.email && (
                            <FormFeedback>{emailFormik.errors.email}</FormFeedback>
                          )}
                        </div>
                        <Row className="mb-0">
                          <Col className="col-12 text-end">
                            <button
                              className="btn btn-primary w-md waves-effect waves-light"
                              type="submit"
                              disabled={emailFormik.isSubmitting}
                            >
                              {emailFormik.isSubmitting ? "Sending..." : "Reset"}
                            </button>
                          </Col>
                        </Row>
                      </Form>
                    )}

                    {step === 2 && (
                      <Form onSubmit={resetFormik.handleSubmit} noValidate>
                        <div className="mb-3">
                          <Label className="form-label" htmlFor="resetCode">Reset Code</Label>
                          <Input
                            type="text"
                            id="resetCode"
                            name="resetCode"
                            placeholder="Enter reset code"
                            onChange={resetFormik.handleChange}
                            onBlur={resetFormik.handleBlur}
                            value={resetFormik.values.resetCode}
                            invalid={resetFormik.touched.resetCode && !!resetFormik.errors.resetCode}
                          />
                          {resetFormik.touched.resetCode && resetFormik.errors.resetCode && (
                            <FormFeedback>{resetFormik.errors.resetCode}</FormFeedback>
                          )}
                        </div>
                        <div className="mb-3">
                          <Label className="form-label" htmlFor="newPassword">New Password</Label>
                          <Input
                            type="password"
                            id="newPassword"
                            name="newPassword"
                            placeholder="Enter new password"
                            onChange={resetFormik.handleChange}
                            onBlur={resetFormik.handleBlur}
                            value={resetFormik.values.newPassword}
                            invalid={resetFormik.touched.newPassword && !!resetFormik.errors.newPassword}
                          />
                          {resetFormik.touched.newPassword && resetFormik.errors.newPassword && (
                            <FormFeedback>{resetFormik.errors.newPassword}</FormFeedback>
                          )}
                        </div>
                        <Row className="mb-0">
                          <Col className="col-12 text-end">
                            <button
                              className="btn btn-primary w-md waves-effect waves-light"
                              type="submit"
                              disabled={resetFormik.isSubmitting}
                            >
                              {resetFormik.isSubmitting ? "Resetting..." : "Submit"}
                            </button>
                          </Col>
                        </Row>
                      </Form>
                    )}

                  </div>
                </CardBody>
              </Card>
             
            </Col>
          </Row>
        </Container>
      </div>
    </React.Fragment>
  );
};

export default ForgetPasswordPage;
