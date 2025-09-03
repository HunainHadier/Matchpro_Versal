import React, { useState } from "react";
import { Row, Col, Input, Label, Button } from "reactstrap";
import { useAuth } from "store/auth";
import { useNavigate } from "react-router-dom";

const EditBank = () => {

    const [formData, setFormData] = useState({
        ammounts: "",
        comments: "",
    });


    const [textcount, setTextCount] = useState(0);
    const [textareabadge, setTextAreaBadge] = useState(false);
    const max_len = 225;
    const { authorizationToken, clientId, locationId } = useAuth();
    const BASE_URL = process.env.REACT_APP_BASE_URL;

    const navigate = useNavigate();
    const textareachange = (event) => {
        const count = event.target.value.length;
        setTextAreaBadge(count > 0);
        setTextCount(count);
        setFormData((prev) => ({
            ...prev,
            textarea: event.target.value,
        }));
    };

    const saveDeposit = async () => {
        try {
            const response = await fetch(`${BASE_URL}/SaveDeposit`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: authorizationToken,
                    clientId: clientId,
                    locationId: locationId,
                },
                body: JSON.stringify({
                    amount: formData.ammounts,
                    comments: formData.textarea,
                }),
            });

            if (!response.ok) {
                throw new Error(`Status: ${response.status}`);
            }

            const data = await response.json();
            console.log("Deposit Saved:", data);
            alert("Deposit saved successfully!");
        } catch (error) {
            console.error("Error saving deposit:", error);
            alert("Failed to save deposit!");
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
    const handleReset = () => {
        navigate(-1);
    };
    return (
        <div className="d-flex justify-content-center bg-gray-50 min-h-screen">
            <div className="bg-white shadow-lg rounded-3 p-4 w-100" style={{ maxWidth: "1000px", marginTop: "110px", marginBottom: "80px" }}>
                <h2 className="text-2xl font-semibold text-start mb-3">Update Bank Details</h2>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <Row>
                        <Col lg="12">
                            <div className="mb-4">
                                <Label>Amount</Label>
                                <Input type="number" name="ammounts" placeholder="Enter amount" onChange={handleChange} value={formData.ammounts} required />
                            </div>
                        </Col>
                        <Col lg="12">
                            <div className="mb-4">
                                <Label>Comments</Label>
                                <Input type="textarea" name="textarea" placeholder="Type your comment here" id="textarea" onChange={textareachange} maxLength={max_len} rows="3" value={formData.textarea} />
                            </div>
                        </Col>
                    </Row>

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

export default EditBank;