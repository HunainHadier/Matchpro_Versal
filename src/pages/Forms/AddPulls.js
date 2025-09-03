import React, { useState } from "react";
import { Row, Col, Input, Label, Button, Modal, ModalHeader, ModalBody, } from "reactstrap";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { useAuth } from "store/auth";


const AddPulls = () => {
  const [formData, setFormData] = useState({
    amount: "",
    depositTypeId: "2",
    comment: "",
  });


  const handleReset = () => {
    setFormData({
      amount: "",
      depositTypeId: "2",
      comment: "",
    })
    navigate(-2);
  };

  const [textcount, setTextCount] = useState(0);
  const [textareabadge, setTextAreaBadge] = useState(false);
  const max_len = 225; // Updated the max length for consistency
  const BASE_URL = process.env.REACT_APP_BASE_URL;
  const { authorizationToken, clientId, locationId, userId } = useAuth();
  const navigate = useNavigate();
  const [modal, setModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  function textareachange(event) {
    const count = event.target.value.length;
    setTextAreaBadge(count > 0);
    setTextCount(count);
    setFormData((prev) => ({
      ...prev,
      comment: event.target.value,
    }));
  }
  const saveDeposit = async () => {
    try {
      const payload = {
        amount: formData.amount,
        comment: formData.comment,
        depositTypeId: "2"
      };
      const response = await fetch(`${BASE_URL}/SaveDeposit`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: authorizationToken,
          clientId: clientId,
          locationId: locationId,
          userId: userId,

        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const data = await response.json();
        console.log("Updated:", data);
        setShowSuccessModal(true);

        // Redirect after 2 seconds
        setTimeout(() => {
          navigate("/pull");
        }, 2000);

      } else {
        console.error("Error Save Pull:", response);
      }
    } catch (error) {
      console.error("Update error:", error);
    }
  };


  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    saveDeposit();
  };

  return (
    <div className="d-flex justify-content-center bg-gray-50 min-h-screen">
      <div className="bg-white shadow-lg rounded-3 p-4 w-100" style={{ maxWidth: "1000px", marginTop: "110px", marginBottom: "80px" }}>
        <h2 className="text-2xl font-semibold text-start mb-3">Add New Pulls Details</h2>
        <form onSubmit={handleSubmit} className="space-y-6">

          <Row>
            <Col lg="12">
              <div className="mb-4">
                <Label>Amount</Label>
                <Input type="number" name="amount" placeholder="Enter Amount" onChange={handleChange} value={formData.amount} required />
              </div>
            </Col>

            <Col lg="12">
              <div className="mb-4">
                <Label>Comments</Label>
                <Input type="textarea" name="textarea" placeholder="Type your comments here" onChange={textareachange} maxLength={max_len} rows="3" value={formData.comment} />
              </div>
            </Col>

          </Row>

          {/* Buttons */}

          <div className="d-flex justify-content-start pt-4">
            <Button
              type="submit"
              color="primary"
              onClick={handleSubmit}
              className="me-2"
            >
              Submit
            </Button>
            <Button
              type="button"
              color="secondary"
              onClick={handleReset}
            >
              Cancel
            </Button>
          </div>


        </form>
      </div>
      {/* Success Confirmation Modal */}
      <Modal isOpen={showSuccessModal} toggle={() => setShowSuccessModal(false)}>
        <ModalHeader toggle={() => setShowSuccessModal(false)}>Success</ModalHeader>
        <ModalBody>
          Pull has been Add successfully.
        </ModalBody>

      </Modal>
    </div>
  );
};

export default AddPulls;