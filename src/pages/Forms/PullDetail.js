import React, { useState } from "react";
import { Row, Col, Input, Label, Button } from "reactstrap";

const PullDetail = () => {
  const [formData, setFormData] = useState({
    ammounts: "",
    comments: "",
  });
  const handleReset = () => {
    setFormData({
      ammounts: "",
      comments: "",
    })
  };

  const [textcount, setTextCount] = useState(0);
  const [textareabadge, setTextAreaBadge] = useState(false);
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

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Form Submitted", formData);
  };

  return (
    <div className="d-flex justify-content-center bg-gray-50 min-h-screen">
      <div className="bg-white shadow-lg rounded-3 p-4 w-100" style={{ maxWidth: "1000px", marginTop: "110px", marginBottom: "80px" }}>
        <h2 className="text-2xl font-semibold text-start mb-3"> Update Pull Details  </h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          <Row>
            <Col lg="12">
              <div className="mb-4">
                <Label>Amount</Label>
                <Input type="number" name="ammounts" placeholder="Enter amount" onChange={handleChange} value={formData.ammounts} required />
              </div>
              <div className="mb-4">
                <Label>Comments</Label>
                <Input type="textarea" name="textarea" placeholder="Type your comment here" id="textarea" onChange={textareachange} maxLength={max_len} rows="3" value={formData.textarea}  />
              </div>
            </Col>
          </Row>

          {/* Buttons */}
          <div className="flex justify-end gap-4 pt-4">
            <Button type="submit" color="primary"> Submit  </Button>{" "}
            <Button type="button" color="secondary" onClick={handleReset}> Cancel </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PullDetail;
