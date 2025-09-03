import React, { useState } from "react";
import { Row, Col, Input, Label, Button, Modal, ModalHeader, ModalBody, } from "reactstrap";
import { useNavigate } from "react-router-dom";
import { useAuth } from "store/auth";

const AddBank = () => {
  const [formData, setFormData] = useState({
    amount: "",
    depositTypeId: "1",
    comment: "",
  });



  const [textcount, setTextCount] = useState(0);
  const [textareabadge, setTextAreaBadge] = useState(false);
  const max_len = 225;
  const BASE_URL = process.env.REACT_APP_BASE_URL;
  const { authorizationToken, clientId, locationId, userId } = useAuth();
  const navigate = useNavigate();
  const [modal, setModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);


  // Handling text area input change
  function textareachange(event) {
    const count = event.target.value.length;
    setTextAreaBadge(count > 0);
    setTextCount(count);
    setFormData((prev) => ({
      ...prev,
      comment: event.target.value,
    }));
  }

  // Save Bank deposit function
  const saveDeposit = async () => {
    try {
      const payload = {
        amount: formData.amount,
        comment: formData.comment,
        depositTypeId: "1", // You can customize the depositTypeId for Bank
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
        setShowSuccessModal(true);

        // Redirect after 2 seconds
        setTimeout(() => {
          navigate("/bank");
        }, 2000);

      } else {
        console.error("Error Save Bank Deposit:", response);
      }
    } catch (error) {
      console.error("Update error:", error);
    }
  };

  // Handling input changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Form submit handler
  const handleSubmit = (e) => {
    e.preventDefault();
    saveDeposit();
  };

  const handleReset = () => {
    navigate(-1);
  };

  return (
    <div className="d-flex justify-content-center bg-gray-50 min-h-screen">
      <div className="bg-white shadow-lg rounded-3 p-4 w-100" style={{ maxWidth: "1000px", marginTop: "110px", marginBottom: "80px" }}>
        <h2 className="text-2xl font-bold text-gray-800 mb-3">Add New Bank Details</h2>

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
                <Input type="textarea" name="textarea" placeholder="Type your comment" onChange={textareachange} maxLength={max_len} rows="3" value={formData.comment} />
              </div>
            </Col>
          </Row>

          {/* Buttons */}
          <div className="d-flex">
            <Button color="primary" type="submit" className="w-full me-2">
              Submit
            </Button>
            <Button type="button" color="secondary" onClick={handleReset}>
              Cancel
            </Button>
          </div>
        </form>
      </div>
      {/* Success Confirmation Modal */}
      <Modal isOpen={showSuccessModal} toggle={() => setShowSuccessModal(false)}>
        <ModalHeader toggle={() => setShowSuccessModal(false)}>Success</ModalHeader>
        <ModalBody>
          Bank has been Add successfully.
        </ModalBody>

      </Modal>
    </div>
  );
};

export default AddBank;