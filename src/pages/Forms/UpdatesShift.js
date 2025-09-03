import React, { useState, useEffect } from "react";
import { Row, Col, Input, Label, Button, Alert, Modal, ModalHeader, ModalBody } from "reactstrap";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { useAuth } from "store/auth";
import Flatpickr from "react-flatpickr";
import "flatpickr/dist/themes/material_blue.css"; // Flatpickr styling

const UpdateShift = () => {
  const { id } = useParams(); // Get shift ID from URL
  const location = useLocation();
  const [formData, setFormData] = useState({
    id: "",
    startingTime: "",
    time: "",
    startingBalance: "",
    endingBalance: "",
    comment: "",
  });

  const [textcount, setTextCount] = useState(0);
  const [textareabadge, setTextAreaBadge] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const BASE_URL = process.env.REACT_APP_BASE_URL;
  const { userId, clientId, locationId, authorizationToken } = useAuth();
  const navigate = useNavigate();
  const max_len = 225;

  // Fetch shift data by ID
  const getShiftById = async (id) => {
    try {
      const response = await fetch(`${BASE_URL}/GetShiftById?shiftId=${id}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: authorizationToken,
          clientId,
          locationId,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setFormData({
          id: data.id,
          startingTime: data.startingTime || "",
          time: data.time || "",
          startingBalance: data.startingBalance || "",
          endingBalance: data.endingBalance || "",
          comment: data.comment || "",
        });
      } else {
        const errorData = await response.json();
        setErrorMessage(errorData.message || "Failed to fetch shift data.");
      }
    } catch (error) {
      setErrorMessage("Error fetching shift data.");
      console.error("GetShiftById Error:", error);
    }
  };

  useEffect(() => {
    getShiftById(id);
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const textareachange = (e) => {
    const count = e.target.value.length;
    setTextCount(count);
    setTextAreaBadge(count > 0);
    setFormData((prev) => ({
      ...prev,
      comment: e.target.value,
    }));
  };

  // Update Shift function with partial update support
  const updateShift = async () => {
    try {
      setIsSubmitting(true);

      // Build dynamic payload only with non-empty fields
      const payload = { shiftId: id };
      if (formData.startingTime) payload.startingTime = formData.startingTime;
      if (formData.time) payload.time = formData.time;
      if (formData.startingBalance) payload.startingBalance = formData.startingBalance;
      if (formData.endingBalance) payload.endingBalance = formData.endingBalance;
      if (formData.comment) payload.comment = formData.comment;
      payload.photo = ""; // assuming photo update not required

      const response = await fetch(`${BASE_URL}/UpdateShift`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: authorizationToken,
          clientId,
          locationId,
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const result = await response.json();
        setSuccessMessage("Shift updated successfully.");
        setErrorMessage("");
        localStorage.setItem("shiftStatus", "ended");
        setShowSuccessModal(true);

        setTimeout(() => {
          navigate("/shift");
          setTimeout(() => {
            window.location.reload();
          }, 500);
        }, 1500);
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
    if (!userId) {
      setErrorMessage("User ID is missing.");
      return;
    }
    updateShift();
  };

  useEffect(() => {
    if (location.state?.time) {
      const initialTime = new Date(location.state.time);
      const formattedTime = initialTime.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });

      setFormData((prev) => ({
        ...prev,
        time: formattedTime,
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
        endingTime: formattedCurrentTime,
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

  return (
    <div className="d-flex justify-content-center bg-gray-50 min-h-screen">
      <div className="bg-white shadow-lg rounded-3 p-4 w-100" style={{ maxWidth: "1000px", marginTop: "110px", marginBottom: "80px" }}>
        <h2 className="text-2xl font-semibold text-start mb-3">Update Shift</h2>

        {successMessage && <Alert color="success">{successMessage}</Alert>}
        {errorMessage && <Alert color="danger">{errorMessage}</Alert>}

        <form onSubmit={handleSubmit} className="space-y-6">
          <Row>
            <Col lg="12">
              <div className="mb-4">
                <Label>Starting Time</Label>
                <Flatpickr
                  className="form-control w-full h-10 px-3 text-sm border rounded"
                  placeholder="Enter Starting Time"
                  options={{ enableTime: true, noCalendar: true, enableSeconds: false, dateFormat: "h:i K", time_24hr: false }}
                  value={formData.startingTime}
                  onChange={(date) => handleDateChange("startingTime", date)}
                />
              </div>

              <div className="mb-4">
                <Label>End Time</Label>
                <Flatpickr
                  className="form-control w-full h-10 px-3 text-sm border rounded"
                  placeholder="Enter Ending Time"
                  options={{ enableTime: true, noCalendar: true, enableSeconds: false, dateFormat: "h:i K", time_24hr: false }}
                  value={formData.time}
                  onChange={(date) => handleDateChange("time", date)}
                />
              </div>

              <div className="mb-4">
                <Label>Starting Balance</Label>
                <Input
                  type="number"
                  name="startingBalance"
                  onChange={handleChange}
                  value={formData.startingBalance}
                />
              </div>

              <div className="mb-4">
                <Label>Ending Balance</Label>
                <Input
                  type="number"
                  name="endingBalance"
                  onChange={handleChange}
                  value={formData.endingBalance}
                />
              </div>

              <div className="mb-4">
                <Label>Comments</Label>
                <Input
                  type="textarea"
                  name="comment"
                  placeholder="Type your comments here"
                  onChange={textareachange}
                  maxLength={max_len}
                  rows="3"
                  value={formData.comment}
                />
              </div>
            </Col>
          </Row>

          <div className="d-flex justify-content-start mt-4">
            <Button
              type="submit"
              color="primary"
              disabled={isSubmitting}
              className="me-2"
            >
              {isSubmitting ? "Updating..." : "Update"}
            </Button>
            <Button
              type="reset"
              color="secondary"
              onClick={() => navigate("/shift-table")}
            >
              Cancel
            </Button>
          </div>

        </form>
      </div>

      {/* Success Confirmation Modal */}
      <Modal isOpen={showSuccessModal} toggle={() => setShowSuccessModal(false)}>
        <ModalHeader toggle={() => setShowSuccessModal(false)}>Success</ModalHeader>
        <ModalBody>Shift has been updated successfully.</ModalBody>
      </Modal>
    </div>
  );
};

export default UpdateShift;
