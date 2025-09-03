


import React, { useState, useEffect } from "react";
import { Row, Col, Input, Label, Button, InputGroup } from "reactstrap";
import Flatpickr from "react-flatpickr";
import "flatpickr/dist/themes/light.css";
import { useAuth } from "store/auth";
import { Modal, ModalHeader, ModalBody, ModalFooter } from "reactstrap";
import { useNavigate } from "react-router-dom";
import Loader from '../../components/Common/loader';

const OtherSetting = () => {
  const BASE_URL = process.env.REACT_APP_BASE_URL;
  const { authorizationToken, clientId, locationId } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true); // ✅

  const [formData, setFormData] = useState({
    id: null, // to track if record exists
    openTime: "",
    closeTime: "",
    restrictionHours: "",
    startingMatchPoints: "",
  });

  const [errors, setErrors] = useState({});
  const [modal, setModal] = useState(false);

  // Fetch existing schedule on component mount
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const url = `${BASE_URL}/Setting/GetCustomerSchedule?clientId=${clientId}&locationId=${locationId}`;
        const response = await fetch(url, {
          headers: {
            Authorization: authorizationToken,
          },
        });
        if (response.ok) {
          const data = await response.json();
          if (data.length > 0) {
            const record = data[0];
            setFormData({
              id: record.id,
              openTime: record.openTime ? record.openTime.slice(0, 5) : "", // e.g. "07:00"
              closeTime: record.closeTime ? record.closeTime.slice(0, 5) : "",
              restrictionHours: record.restrictionHours || "",
              startingMatchPoints: record.startingMatchPoints ? record.startingMatchPoints.join(",") : "",
            });
          }
        } else {
          console.log("Failed to fetch data", response);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);  // 🔥 Yahan har haal mein loader band kar do
      }
    };

    fetchData();
  }, [BASE_URL, authorizationToken, clientId, locationId]);

  const validateFields = () => {
    const newErrors = {};

    if (!formData.openTime) newErrors.openTime = "Opening time is required";
    if (!formData.closeTime) newErrors.closeTime = "Closing time is required";

    if (!formData.restrictionHours || isNaN(formData.restrictionHours) || Number(formData.restrictionHours) <= 0) {
      newErrors.restrictionHours = "Enter a valid positive number for restriction hours";
    }

    if (formData.startingMatchPoints) {
      const isValid = formData.startingMatchPoints
        .split(",")
        .every(val => !isNaN(val.trim()) && val.trim() !== "");

      if (!isValid) {
        newErrors.startingMatchPoints = "Enter comma-separated valid numbers only (e.g. 10,20,30)";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Save or update depending on whether id exists
  const SaveOrUpdateCustomerSchedule = async () => {
    try {
      const url = `${BASE_URL}/Setting/SaveOrUpdateCustomerSchedule`;

      const payload = {
        clientId: clientId,
        locationId: locationId,
        openTime: formData.openTime,
        closeTime: formData.closeTime,
        restrictionHours: Number(formData.restrictionHours),
        startingMatchPoints: formData.startingMatchPoints || "",
      };

      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: authorizationToken,
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const data = await response.json();
        console.log("Success:", data);
        toggleModal();
        // setTimeout(() => {
        //   navigate(-1);
        // }, 1000);
      } else {
        const errorData = await response.json();
        console.log("API Error:", errorData);
      }
    } catch (error) {
      console.error("Error:", error);
    }
  };




  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleDateChange = (name, date) => {
    const timeString = date ? date.toTimeString().substring(0, 5) : "";
    setFormData(prev => ({
      ...prev,
      [name]: timeString,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateFields()) {
      SaveOrUpdateCustomerSchedule();
    }
  };

  const handleReset = () => {
    setFormData({
      id: null,
      openTime: "",
      closeTime: "",
      restrictionHours: "",
      startingMatchPoints: "",
    });
    setErrors({});
  };

  const toggleModal = () => setModal(!modal);

  return (
    <>
      {loading ? (
        <div className="d-flex justify-content-center align-items-center" style={{ height: "80vh" }}>
          <Loader />
        </div>
      ) : (
        <div className="d-flex justify-content-center bg-gray-50 min-h-screen">
          <div className="bg-white shadow-lg rounded-3 p-4 w-100" style={{ maxWidth: "1000px", marginTop: "110px", marginBottom: "80px" }}>
            <h2 className="text-2xl font-semibold text-start mb-3">Other Settings</h2>
            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              <Row>
                <Col lg="6">
                  <div className="mb-4">
                    <Label>Store Opening Time</Label>
                    <InputGroup>
                      <Flatpickr
                        className="form-control"
                        placeholder="hh:mm AM/PM"
                        value={formData.openTime}
                        options={{ enableTime: true, noCalendar: true, dateFormat: "h:i K", time_24hr: false }}
                        onChange={(date) => handleDateChange("openTime", date[0])}
                      />
                    </InputGroup>
                    {errors.openTime && <small className="text-danger">{errors.openTime}</small>}
                  </div>

                  <div className="mb-4">
                    <Label>Store Closing Time</Label>
                    <InputGroup>
                      <Flatpickr
                        className="form-control"
                        placeholder="hh:mm AM/PM"
                        value={formData.closeTime}
                        options={{ enableTime: true, noCalendar: true, dateFormat: "h:i K", time_24hr: false }}
                        onChange={(date) => handleDateChange("closeTime", date[0])}
                      />
                    </InputGroup>
                    {errors.closeTime && <small className="text-danger">{errors.closeTime}</small>}
                  </div>

                </Col>

                <Col lg="6">
                  <div className="mb-4">
                    <Label>Match Points Restrictions Hours</Label>
                    <Input
                      type="number"
                      placeholder="Enter Match Points"
                      name="restrictionHours"
                      value={formData.restrictionHours}
                      onChange={handleChange}
                    />
                    {errors.restrictionHours && <small className="text-danger">{errors.restrictionHours}</small>}
                  </div>

                  <div className="mb-4">
                    <Label>Default Starting Match Points</Label>
                    <Input
                      type="text"
                      placeholder="Enter values like 10,20,30,40,50"
                      name="startingMatchPoints"
                      value={formData.startingMatchPoints}
                      onChange={handleChange}
                    />
                    {errors.startingMatchPoints && <small className="text-danger">{errors.startingMatchPoints}</small>}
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

          <Modal isOpen={modal} toggle={toggleModal}>
            <ModalHeader toggle={toggleModal}>Success</ModalHeader>
            <ModalBody>Your settings have been saved successfully!</ModalBody>
            <ModalFooter>
              <Button color="primary" onClick={toggleModal}>OK</Button>
            </ModalFooter>
          </Modal>
        </div>
      )}
    </>
  );

};

export default OtherSetting;
