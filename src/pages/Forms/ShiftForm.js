import React, { useState, useEffect } from "react";
import {
  Row,
  Col,
  Input,
  Label,
  Button,
  InputGroup,
  Modal,
  ModalHeader,
  ModalBody,
} from "reactstrap";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "store/auth";
import Flatpickr from "react-flatpickr";
import "flatpickr/dist/themes/light.css";

const ShiftForm = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const { authorizationToken, clientId, locationId, userId } = useAuth();
  const BASE_URL = process.env.REACT_APP_BASE_URL;

  // ✅ Fix: Define shift status state at top
  const [isShiftStarted, setIsShiftStarted] = useState(() => {
    return localStorage.getItem("shiftStatus") === "started";
  });

  const [formData, setFormData] = useState({
    StartingTime: "",
    startingBalance: "",
    comment: "",
  });

  const [textcount, setTextCount] = useState(0);
  const [textareabadge, setTextAreaBadge] = useState(false);
  const max_len = 225;
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const handleReset = () => {
    setFormData({
      StartingTime: "",
      startingBalance: "",
      comment: "",
    });
  };

  const textareachange = (event) => {
    const count = event.target.value.length;
    setTextAreaBadge(count > 0);
    setTextCount(count);
    setFormData((prev) => ({
      ...prev,
      comment: event.target.value,
    }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const saveShift = async () => {
    try {
      const dataToSend = {
        ...formData,
        startingBalance: formData.startingBalance || "",
      };

      const response = await fetch(`${BASE_URL}/SaveShift`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: authorizationToken,
          clientId: clientId?.toString(),
          locationId: locationId?.toString(),
          userId: userId?.toString(),
        },
        body: JSON.stringify(dataToSend),
      });

      if (response.ok) {
        const data = await response.json();
        localStorage.setItem("shiftId", data.shiftId);

        // ✅ Set shift status to started
        localStorage.setItem("shiftStatus", "started");
        setIsShiftStarted(true);

        setShowSuccessModal(true);

        setTimeout(() => {
          navigate("/shift");
          window.location.reload(); // ✅ this forces full reload
        }, 2000);

      } else {
        const error = await response.json();
        console.error("Error saving shift:", error);
      }
    } catch (error) {
      console.error("Save Shift Error:", error);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    saveShift();
  };

  const handleCancelClick = () => {
    localStorage.setItem("shiftStatus", "ended");

    const previousPath = localStorage.getItem("previousPath") || "/dashboard";

    navigate(previousPath, { replace: true });
    navigate("/dashboard", { replace: true });

    window.location.reload();
  };

  useEffect(() => {
    if (location.state?.StartingTime) {
      const initialTime = new Date(location.state.StartingTime);
      const formattedTime = initialTime.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });

      setFormData((prev) => ({
        ...prev,
        StartingTime: formattedTime,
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
        StartingTime: formattedCurrentTime,
      }));
    }
  }, [location.state]);

  useEffect(() => {
    localStorage.setItem("previousPath", window.location.pathname);
  }, []);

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
      <div
        className="bg-white shadow-lg rounded-3 p-4 w-100"
        style={{ maxWidth: "1000px", marginTop: "110px", marginBottom: "80px" }}
      >
        <h2 className="text-2xl font-semibold text-start mb-3">Start Shift</h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          <Row>
            <Col lg="12">
              <div className="mb-4">
                <Label>Starting Time</Label>
                <InputGroup>
                  <Flatpickr
                    className="form-control w-full h-10 px-3 text-sm border rounded"
                    placeholder="Enter Starting Time"
                    required
                    options={{
                      enableTime: true,
                      noCalendar: true,
                      enableSeconds: false,
                      dateFormat: "h:i K",
                      time_24hr: false,
                    }}
                    value={formData.StartingTime}
                    onChange={(date) =>
                      handleDateChange("StartingTime", date)
                    }
                  />
                </InputGroup>
              </div>
              <div className="mb-4">
                <Label>Starting Balance</Label>
                <Input
                  type="number"
                  name="startingBalance"
                  placeholder="Enter starting balance"
                  onChange={handleChange}
                  value={formData.startingBalance}
                  required
                />
              </div>
            </Col>
            <Col lg="12">
              <div className="mb-4">
                <Label>Ending Time</Label>
                <InputGroup>
                  <Flatpickr
                    className="form-control w-full h-10 px-3 text-sm border rounded bg-gray-300 text-gray-500 cursor-not-allowed opacity-75 border-gray-300"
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
                    disabled
                    onChange={(date) => handleDateChange("EndingTime", date)}
                  />
                </InputGroup>
              </div>

              <div className="mb-4">
                <Label>Ending Balance</Label>
                <Input
                  type="number"
                  name="endingBalance"
                  placeholder="Enter Ending Balance"
                  value={formData.endingBalance}
                  disabled
                  className="bg-gray-300 text-gray-500 cursor-not-allowed opacity-75 border-gray-300"
                />
              </div>
              <div className="mb-4">
                <Label>Comments</Label>
                <Input
                  type="textarea"
                  name="comment"
                  id="comment"
                  placeholder="Type your comments here"
                  onChange={textareachange}
                  maxLength={max_len}
                  rows="3"
                  value={formData.comment}

                />
              </div>
            </Col>
          </Row>

          <div className="d-flex justify-content-start pt-4">
            <Button type="submit" color="primary" className="me-2">
              Save Shift
            </Button>
            <Button type="button" color="secondary" onClick={handleCancelClick}>
              Cancel
            </Button>
          </div>

        </form>
      </div>

      <Modal isOpen={showSuccessModal} toggle={() => setShowSuccessModal(false)}>
        <ModalHeader toggle={() => setShowSuccessModal(false)}>
          Success
        </ModalHeader>
        <ModalBody>Shift has been started successfully.</ModalBody>
      </Modal>
    </div>
  );
};

export default ShiftForm;
