import React, { useState, useEffect } from "react";
import {
    Row, Col, Input, Label, Button, Modal,
    ModalHeader,
    ModalBody,
} from "reactstrap";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "store/auth";

const UpdateBank = () => {
    const navigate = useNavigate();
    const { id } = useParams();  // Get the ID from URL params for specific record
    const BASE_URL = process.env.REACT_APP_BASE_URL;
    const { authorizationToken, clientId, locationId } = useAuth();
    const [modal, setModal] = useState(false);
    const [showSuccessModal, setShowSuccessModal] = useState(false);

    const [formData, setFormData] = useState({
        id: id,
        amount: "",
        comment: "",
        dispositTypeid: "1"
    });
    const handleReset = () => {
        setFormData({
            id: id,
            amount: "",
            comment: "",
            dispositTypeid: "1"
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
            comment: event.target.value,
        }));
    }

    // Function to get bank details by ID
    const getBankById = async (id) => {
        try {
            const response = await fetch(`${BASE_URL}/GetBankById?id=${id}`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: authorizationToken,
                    clientId: clientId,
                    locationId: locationId,
                }
            });

            if (response.ok) {
                const data = await response.json();
                // Update state with the fetched data
                setFormData({
                    id: data.id,
                    amount: data.amount,
                    comment: data.comment,
                    dispositTypeid: data.dispositTypeid || "1",  // default if undefined
                });
                console.log("Fetched:", data);
            } else {
                console.error("Error fetching data:", response);
            }
        } catch (error) {
            console.error("Error fetching bank details:", error);
        }
    };

    useEffect(() => {
        getBankById(id);  // Fetch data when component mounts
    }, [id]);

    const updateDeposit = async () => {
        try {
            const payload = {
                id: id,
                amount: formData.amount,
                comment: formData.comment,
                dispositTypeid: "1"
            };
            const response = await fetch(`${BASE_URL}/updateDiposit`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: authorizationToken,
                    clientId: clientId,
                    locationId: locationId,
                },
                body: JSON.stringify(payload),
            });

            if (response.ok) {
                // Show success modal
                setShowSuccessModal(true);

                // Redirect after 2 seconds
                setTimeout(() => {
                    navigate("/bank");
                }, 2000);

            } else {
                console.error("Error updating deposit:", response);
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
        updateDeposit();
    };

    return (
        <div className="d-flex justify-content-center bg-gray-50 min-h-screen">
            <div className="bg-white shadow-lg rounded-3 p-4 w-100" style={{ maxWidth: "1000px", marginTop: "110px", marginBottom: "80px" }}>
                <h2 className="text-2xl font-semibold text-start mb-3">   Update Bank Details</h2>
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
                                <Input type="textarea" name="comment" id="textarea" placeholder="Type your comments here" onChange={textareachange} maxLength={max_len} rows="3" value={formData.comment}  />
                            </div>
                        </Col>
                    </Row>

                    {/* Buttons */}
                    <div className="flex justify-end gap-4 pt-4">
                        <Button type="submit" color="primary">  Update  </Button>{" "}
                        <Button type="button" color="secondary" onClick={handleReset}> Cancel </Button>
                    </div>
                </form>
            </div>
            {/* Success Confirmation Modal */}
            <Modal isOpen={showSuccessModal} toggle={() => setShowSuccessModal(false)}>
                <ModalHeader toggle={() => setShowSuccessModal(false)}>Success</ModalHeader>
                <ModalBody>
                    Bank has been updated successfully.
                </ModalBody>

            </Modal>

        </div>
    );
};

export default UpdateBank;
