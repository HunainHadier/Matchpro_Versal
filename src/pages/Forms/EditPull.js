import React, { useState } from "react";
import { Row, Col, Input, Label, Button } from "reactstrap";
import { useNavigate } from "react-router-dom";

const EditPulls = () => {
       const navigate = useNavigate();
    const [formData, setFormData] = useState({
        ammounts: "",
        comments: "",
    });
    const handleReset = () => {
        setFormData({
            ammounts: "",
            comments: "",
        })
        navigate(-1)
    };

    const [textcount, setTextCount] = useState(0);
    const [textareabadge, setTextAreaBadge] = useState(false);
    
    const max_len = 225; // Updated the max length for consistency
 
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
                <h2 className="text-2xl font-semibold text-start mb-3">Update Pulls Details</h2>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <Row>
                        <Col lg="12">
                            <div className="mb-4">
                                <Label>Amount</Label>
                                <Input type="number" name="ammounts" placeholder="Enter Amount" onChange={handleChange} value={formData.ammounts} required />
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

                    <div className="d-flex">
                        <Button color="primary" type="submit" className="w-full me-2">
                            Update
                        </Button>
                        <Button type="button" color="secondary" onClick={handleReset}>
                            Cancel
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EditPulls;