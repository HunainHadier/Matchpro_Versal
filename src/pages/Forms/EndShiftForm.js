import React, { useState, useEffect } from "react";
import { Row, Col, Input, Label, Button, InputGroup, Modal, ModalHeader, ModalBody } from "reactstrap";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "store/auth";
import Flatpickr from "react-flatpickr";
import "flatpickr/dist/themes/material_blue.css"; // Flatpickr styling

const EndShiftForm = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const shiftId = localStorage.getItem("shiftId");
  const [modal, setModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const [formData, setFormData] = useState({
    endingBalance: "",
    Comment: location.state?.Comment || "",
    EndingTime: "",
  });

  const [textcount, setTextCount] = useState(0);
  const [textareabadge, setTextAreaBadge] = useState(false);
  const max_len = 225;

  const { authorizationToken, clientId, locationId } = useAuth();
  const BASE_URL = process.env.REACT_APP_BASE_URL;

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const textareachange = (event) => {
    const count = event.target.value.length;
    setTextAreaBadge(count > 0);
    setTextCount(count);
    setFormData((prev) => ({
      ...prev,
      Comment: event.target.value,
    }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const updateShift = async () => {
    if (!shiftId) {
      setErrorMessage("Shift ID not found.");
      return;
    }

    try {
      setIsSubmitting(true);

      const response = await fetch(`${BASE_URL}/UpdateEndShift`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: authorizationToken,
          clientId,
          locationId,
        },
        body: JSON.stringify({
          shiftId,
          endingBalance: formData.endingBalance,
          comment: formData.Comment,
          Time: formData.EndingTime,
          photo: "",
        }),
      });

      if (response.ok) {
        const result = await response.json();
        setSuccessMessage("Shift End successfully.");
        setErrorMessage("");

        // Set shift status as ended
        localStorage.setItem("shiftStatus", "ended");

        // Navigate to shift table and reload page
        navigate("/shift");
        setTimeout(() => window.location.reload(), 100); // slight delay to ensure navigation
      } else {
        const err = await response.json();
        setErrorMessage(err.message || "Failed to update shift.");
      }
    } catch (error) {
      console.error("UpdateShift Error:", error);
      setErrorMessage("An error occurred while updating shift.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    updateShift();
  };

  useEffect(() => {
    if (location.state?.EndingTime) {
      const initialTime = new Date(location.state.EndingTime);
      const formattedTime = initialTime.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
      setFormData((prev) => ({
        ...prev,
        EndingTime: formattedTime,
      }));
    } else {
      const currentTime = new Date();
      const formattedCurrentTime = currentTime.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
      setFormData((prev) => ({
        ...prev,
        EndingTime: formattedCurrentTime,
      }));
    }
  }, [location.state]);

  const handleDateChange = (field, date) => {
    if (!date[0]) return;

    const selectedDate = new Date(date[0]);
    const timeString = selectedDate.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

    setFormData((prev) => ({
      ...prev,
      [field]: timeString,
    }));
  };

  const handleCancelClick = () => {
    localStorage.setItem("shiftStatus", "started");
    const previousPath = localStorage.getItem("previousPath") || '/dashboard';
    navigate(previousPath, { replace: true });
    window.location.reload();
  };

  useEffect(() => {
    localStorage.setItem("previousPath", window.location.pathname);
  }, []);

  return (
    <div className="d-flex justify-content-center bg-gray-50 min-h-screen">
      <div className="bg-white shadow-lg rounded-3 p-4 w-100" style={{ maxWidth: "1000px", marginTop: "110px", marginBottom: "80px" }}>
        <h2 className="text-2xl font-semibold text-start mb-3">End Shift</h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          {errorMessage && <div className="alert alert-danger">{errorMessage}</div>}
          <Row>
            <Col lg="12">
              <div className="mb-4">
                <Label>Ending Time</Label>
                <InputGroup>
                  <Flatpickr
                    className="form-control w-full h-10 px-3 text-sm border rounded"
                    placeholder="Enter Ending Time"
                    required
                    options={{
                      enableTime: true,
                      noCalendar: true,
                      enableSeconds: false,
                      dateFormat: "h:i K",
                      time_24hr: false,
                    }}
                    value={formData.EndingTime}
                    onChange={(date) => handleDateChange("EndingTime", date)}
                  />
                </InputGroup>
              </div>
            </Col>
            <Col lg="12">
              <div className="mb-4">
                <Label>Ending Balance</Label>
                <Input
                  type="number"
                  name="endingBalance"
                  placeholder="Enter Ending Balance"
                  onChange={handleChange}
                  value={formData.endingBalance}
                  required
                />
              </div>
            </Col>
            <Col lg="12">
              <div className="mb-4">
                <Label>Comments</Label>
                <Input
                  type="textarea"
                  name="Comment"
                  placeholder="Type your comments here"
                  onChange={textareachange}
                  maxLength={max_len}
                  rows="3"
                  value={formData.Comment}

                />
              </div>
            </Col>
          </Row>

          <div className="d-flex justify-content-start pt-4">
            <Button
              type="submit"
              color="primary"
              disabled={isSubmitting}
              className="me-2"
            >
              {isSubmitting ? "Ending..." : "End Shift"}
            </Button>
            <Button
              type="button"
              color="secondary"
              onClick={handleCancelClick}
            >
              Cancel
            </Button>
          </div>

        </form>
      </div>

      <Modal isOpen={showSuccessModal} toggle={() => setShowSuccessModal(false)}>
        <ModalHeader toggle={() => setShowSuccessModal(false)}>Success</ModalHeader>
        <ModalBody>Shift End successfully.</ModalBody>
      </Modal>
    </div>
  );
};

export default EndShiftForm;
