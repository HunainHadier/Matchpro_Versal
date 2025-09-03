import React, { useState } from "react";
import {
  Row,
  Col,
  Input,
  Label,
  Button,
  Modal,
  ModalHeader,
  ModalBody,
} from "reactstrap";
import { useAuth } from "../../store/auth";
import { useNavigate } from "react-router-dom";

const ExpenseTypeDetail = () => {
  const navigate = useNavigate();
  const [expenseType, setExpenseType] = useState({ name: "" });
  const { authorizationToken, clientId, locationId } = useAuth();
  const BASE_URL = process.env.REACT_APP_BASE_URL;
  const handleReset = () => {
    setExpenseType({
      name: "",
    })
    navigate(-1);
  };

  // Modal States
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [modal, setModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setExpenseType((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const saveExpenseType = async () => {
    try {
      const response = await fetch(`${BASE_URL}/SaveExpenseType`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: authorizationToken,
          clientId,
          locationId,
        },
        body: JSON.stringify({
          name: expenseType.name,
        }),
      });

      const data = await response.json();
      console.log("API Response:", data); // 👈 Check this in browser console

      if (response.ok && (data.statusCode === 200 || data.StatusCode === 200)) {
        setShowSuccessModal(true);

        // Redirect after 2 seconds
        setTimeout(() => {
          navigate("/expensetype");
        }, 2000);


      } else {
        const message =
          data.errorMessage || data.message || "Something went wrong!";
        setErrorMessage(message);
        setShowErrorModal(true);
      }
    } catch (error) {
      console.log("Error:", error);
      setErrorMessage("An error occurred while saving.");
      setShowErrorModal(true);
    }
  };


  const handleSubmit = (e) => {
    e.preventDefault();
    saveExpenseType();
  };

  return (
    <div className="d-flex justify-content-center bg-gray-50 min-h-screen">
      <div className="bg-white shadow-lg rounded-3 p-4 w-100" style={{ maxWidth: "1000px", marginTop: "110px", marginBottom: "80px" }}>
        <h2 className="text-2xl font-semibold text-start mb-3"> Add New Expense Type</h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          <Row>
            <Col lg="12">
              <div className="mb-4">
                <Label>Expense Type</Label>
                <Input type="text" name="name" onChange={handleChange} value={expenseType.name} placeholder="Enter Expense Type" required />
              </div>
            </Col>
          </Row>

          <div className="d-flex justify-content-start pt-4">
            <Button type="submit" color="primary" className="me-2">
              Save
            </Button>
            <Button type="button" color="secondary" onClick={handleReset}>
              Cancel
            </Button>
          </div>

        </form>
      </div>

      {/* 🔔 Error Modal */}
      <Modal
        isOpen={showErrorModal}
        toggle={() => setShowErrorModal(!showErrorModal)}
      >
        <ModalHeader toggle={() => setShowErrorModal(!showErrorModal)}>
          Error
        </ModalHeader>
        <ModalBody>
          <p>{errorMessage}</p>
        </ModalBody>
      </Modal>

      {/* Success Confirmation Modal */}
      <Modal isOpen={showSuccessModal} toggle={() => setShowSuccessModal(false)}>
        <ModalHeader toggle={() => setShowSuccessModal(false)}>Success</ModalHeader>
        <ModalBody>
          Expense Type has been Add successfully.
        </ModalBody>

      </Modal>
    </div>
  );
};

export default ExpenseTypeDetail;