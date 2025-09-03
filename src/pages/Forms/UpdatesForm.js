import React, { useState } from "react";
import { Row, Col, Input, Label, Button } from "reactstrap";
import { useNavigate } from "react-router-dom";
import { useAuth } from "store/auth"

const UpdateForm = () => {
  const [formData, setFormData] = useState({
    startingBalance: "",
    endingBalance: "",
    textarea: ""
  });

  const handleReset = () => {
    setFormData({
      startingBalance: "",
      endingBalance: "",
      textarea: ""
    })
  };

  const [textcount, setTextCount] = useState(0);
  const [textareabadge, setTextAreaBadge] = useState(false);
  const BASE_URL = process.env.REACT_APP_BASE_URL;
  const { userId, authorizationToken } = useAuth();
  const navigate = useNavigate();
  const max_len = 225;

  function textareachange(event) {
    const count = event.target.value.length;
    setTextAreaBadge(count > 0);
    setTextCount(count);
    setFormData((prev) => ({
      ...prev,
      textarea: event.target.value,
    }));
  }

  const updateShift = async (id) => {
    try {
      const response = await fetch(`${BASE_URL}/UpdateShift`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: authorizationToken,
        },
        body: JSON.stringify({ ...formData, id, photo: "" }),
      });

      if (response.ok) {
        const data = await response.json();
        console.log("Response:", data);
        navigate("/shift");
      } else {
        const data = await response.json();
        console.error("Error updating user:", data);
      }
    } catch (error) {
      console.error("Update error:", error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Form Submitted", formData);

    // Ensure userId is available before calling updateShift
    if (userId) {
      updateShift(userId);
    } else {
      console.error("User ID is missing");
    }
  };


  return (
    <div className="d-flex justify-content-center bg-gray-50 min-h-screen">
      <div className="bg-white shadow-lg rounded-3 p-4 w-100" style={{ maxWidth: "1000px", marginTop: "110px", marginBottom: "80px" }}>
        <h2 className="text-2xl font-semibold text-start mb-3">  Update Shift  </h2>
        <form onSubmit={handleSubmit} className="space-y-6">

          <Row>
            <Col lg="12">
              <div className="mb-4">
                <Label>Starting Balance</Label>
                <Input type="number" name="startingBalance" placeholder="Enter starting balance" onChange={handleChange} value={formData.startingBalance} required />
              </div>
            </Col>
            <Col lg="12">
              <div className="mb-4">
                <Label>Ending Balance</Label>
                <Input type="number" name="endingBalance" placeholder="Enter ending balance" onChange={handleChange} value={formData.endingBalance} required />
              </div>
            </Col>
            <Col lg="12">
              <div className="mb-4">
                <Label>Comments</Label>
                <Input type="textarea" name="textarea" id="textarea" placeholder="Type your comments here" onChange={textareachange} maxLength={max_len} rows="3" value={formData.textarea} />
              </div>
            </Col>
          </Row>

          {/* Buttons */}
          <div className="flex justify-end gap-4 pt-4">
            <Button type="submit" color="primary">  Update  </Button>
            <Button type="button" color="secondary" onClick={handleReset}> Cancel </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UpdateForm;
