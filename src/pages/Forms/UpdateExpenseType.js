import React, { useState, useEffect } from "react";
import { Row, Col, Input, Label, Button, Form, Modal, ModalHeader, ModalBody, } from "reactstrap";
import { useAuth } from "../../store/auth";
import { useNavigate, useParams } from "react-router-dom";

const BASE_URL = process.env.REACT_APP_BASE_URL;


const AddExpenseType = () => {
  const { id } = useParams();
  const { authorizationToken, clientId, locationId } = useAuth();
  const navigate = useNavigate();

  const [expenseType, setExpenseType] = useState({
    id: id,
    name: "",
  });

  const handleReset = () => {
    setExpenseType({
      id: id,
      name: "",
    })
    navigate(-1);
  };
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  useEffect(() => {
    if (id) {
      getExpenseTypeById(id);
    }
  }, [id]);

  const getExpenseTypeById = async (id) => {
    try {
      const response = await fetch(`${BASE_URL}/GetExpenseTypeById?ExpenseTypeId=${id}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: authorizationToken,
          },
        }
      );

      if (!response.ok) throw new Error("Failed to fetch expense type");
      const data = await response.json();
      setExpenseType(data);
    } catch (error) {
      console.error("Error fetching expense type:", error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setExpenseType((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const updateExpenseType = async () => {
    try {
      const payload = {
        id: expenseType.id,
        name: expenseType.name,
      };

      const response = await fetch(`${BASE_URL}/UpdateExpenseType`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: authorizationToken,
          clientId,
          locationId,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        if (errorData.errorCode === "118000016") {
          setErrorMessage(errorData.errorMessage);
          setShowErrorModal(true);
        } else {
          throw new Error("Failed to update expense type");
        }
      } else {
        // Show success modal
        setShowSuccessModal(true);

        // Redirect after 2 seconds
        setTimeout(() => {
          navigate("/expensetype");
        }, 2000);
      }
    } catch (error) {
      console.error("Error updating expense type:", error);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    updateExpenseType();
  };

  return (
    <div className="d-flex justify-content-center bg-gray-50 min-h-screen">
      <div className="bg-white shadow-lg rounded-3 p-4 w-100" style={{ maxWidth: "1000px", marginTop: "110px", marginBottom: "80px" }}>
        <h2 className="text-2xl font-bold text-gray-800 mb-3">  Update Expense Type  </h2>
        <Form onSubmit={handleSubmit} className="space-y-6">
          <Row>
            <Col lg="12">
              <div className="mb-4">
                <Label>Expense Type Name</Label>
                <Input type="text" name="name" value={expenseType.name} onChange={handleChange} placeholder="Enter Expense Type" required />
              </div>
            </Col>
          </Row>
          <div className="d-flex justify-content-start pt-4">
            <Button type="submit" color="primary" className="me-2">
              Update
            </Button>
            <Button type="button" color="secondary" onClick={handleReset}>
              Cancel
            </Button>
          </div>

        </Form>
      </div>

      {/* Error Modal */}
      <Modal isOpen={showErrorModal} toggle={() => setShowErrorModal(false)}>
        <ModalHeader toggle={() => setShowErrorModal(false)}>
          Error
        </ModalHeader>
        <ModalBody>{errorMessage}</ModalBody>
      </Modal>

      {/* Success Confirmation Modal */}
      <Modal isOpen={showSuccessModal} toggle={() => setShowSuccessModal(false)}>
        <ModalHeader toggle={() => setShowSuccessModal(false)}>Success</ModalHeader>
        <ModalBody>
          Expense Type has been updated successfully.
        </ModalBody>

      </Modal>


    </div>
  );
};

export default AddExpenseType;
