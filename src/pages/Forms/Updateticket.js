
import React, { useState, useEffect, useRef } from "react";
import {
  Row, Col, Input, Label, Button, Modal, ModalHeader, ModalBody,
} from "reactstrap";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "store/auth";
import Webcam from "react-webcam";

const Updateticket = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const webcamRef = useRef(null);

  const [selectedImage, setSelectedImage] = useState(null);
  const [showWebcam, setShowWebcam] = useState(false);
  const [textareabadge, setTextAreaBadge] = useState(false);
  const [textcount, setTextCount] = useState(0);
  const [machineList, setMachineList] = useState([]);
  const [selectedMachine, setSelectedMachine] = useState(null);
  const [modal, setModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [formData, setFormData] = useState({
    transactionId: id,
    points: "",
    photo: "",
    machineId: "",
    comment: "",
  });

  const { authorizationToken, clientId, locationId, UserId } = useAuth();
  const BASE_URL = process.env.REACT_APP_BASE_URL;

  const handleReset = () => {
    setFormData({
      transactionId: id,
      points: "",
      photo: "",
      machineId: "",
      comment: "",
    });
    navigate(-1);
  };

  const getTicketById = async (id) => {
    try {
      const response = await fetch(`${BASE_URL}/GetTransactionById?id=${id}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: authorizationToken,
          clientId,
          locationId,
          UserId,
        },
      });
      if (!response.ok) throw new Error("Failed to fetch ticket");
      const data = await response.json();

      setFormData({
        transactionId: data.id,
        points: data.points || "",
        machineId: data.machineId || "",
        photo: data.photo || "",
        comment: data.comment || "",
      });

      const selected = machineList.find((m) => m.id.toString() === data.machineId?.toString());
      if (selected) setSelectedMachine(selected);
      setSelectedImage(data.photo || null);
    } catch (error) {
      console.error("Error fetching ticket:", error);
    }
  };

  const updateTicket = async () => {
    try {
      const form = new FormData();
      form.append("transactionId", formData.transactionId);
      form.append("points", formData.points);
      form.append("machineId", formData.machineId);
      form.append("comment", formData.comment);
      form.append("Photo", selectedImage || "");

      if (formData.photo && formData.photo.startsWith("data:image")) {
        const res = await fetch(formData.photo);
        const blob = await res.blob();
        form.append("photoFile", blob, "photo.jpg");
      }

      const response = await fetch(`${BASE_URL}/UpdateTransaction`, {
        method: "PUT",
        headers: {
          Authorization: authorizationToken,
          clientId,
          locationId,
          UserId,
        },
        body: form,
      });

      if (response.ok) {
        setShowSuccessModal(true);
        setTimeout(() => {
          navigate("/ticketout");
        }, 2000);
      } else {
        console.error("Failed to update ticket");
      }
    } catch (error) {
      console.error("Update error:", error);
    }
  };

  useEffect(() => {
    if (id) getTicketById(id);
  }, [id]);

  useEffect(() => {
    const getMachineList = async () => {
      try {
        const response = await fetch(`${BASE_URL}/GetMachineList`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: authorizationToken,
            clientId,
            locationId,
          },
        });
        if (!response.ok) throw new Error('Network error');
        const data = await response.json();
        setMachineList(data);
      } catch (error) {
        console.error('Error fetching machine list:', error);
      }
    };
    getMachineList();
  }, [BASE_URL, authorizationToken, clientId, locationId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const openCamera = () => {
    setSelectedImage(null);
    setShowWebcam(true);
  };

  const cancelImage = () => {
    setShowWebcam(false);
    setSelectedImage(null);
    setFormData(prev => ({ ...prev, photo: "" }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result);
        setFormData(prev => ({ ...prev, photo: reader.result }));
      };
      reader.readAsDataURL(file);
      setShowWebcam(false);
    }
  };

  const captureImage = () => {
    const imageSrc = webcamRef.current.getScreenshot();
    if (imageSrc) {
      setSelectedImage(imageSrc);
      setFormData(prev => ({ ...prev, photo: imageSrc }));
      setShowWebcam(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    updateTicket();
  };

  const handleTextareaChange = (e) => {
    const text = e.target.value;
    setFormData(prev => ({ ...prev, comment: text }));
    setTextAreaBadge(text.length > 0);
    setTextCount(text.length);
  };

  const selectMachine = (e) => {
    const selectedId = e.target.value;
    setSelectedMachine(machineList.find((m) => m.id.toString() === selectedId));
    setFormData((prev) => ({
      ...prev,
      machineId: selectedId,
    }));
  };

  return (
    <div className="d-flex justify-content-center bg-gray-50 min-h-screen">
      <div className="bg-white shadow-lg rounded-3 p-4 w-100" style={{ maxWidth: "1000px", marginTop: "110px", marginBottom: "80px" }}>
        <h2 className="text-2xl font-semibold text-start mb-3">Update Ticket Details</h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex flex-col items-center mb-5">
            <div className="w-40 h-40 rounded-full overflow-hidden border-4 border-blue-400 flex justify-center items-center bg-blue-100">
              {selectedImage ? (
                <img src={`${process.env.REACT_APP_BASE_Media_URL}${selectedImage}`} alt="Captured" className="avatar-md rounded-circle img-thumbnail" />
              ) : (
                <span className="text-gray-400 text-sm text-center px-2">Camera feed placeholder</span>
              )}
            </div>

            <div className="d-flex justify-content-start mt-4">
              <Input
                type="file"
                id="fileUpload"
                accept="image/*"
                onChange={handleFileChange}
                style={{ display: "none" }}
              />

              <Button
                color="primary"
                onClick={() => document.getElementById("fileUpload").click()}
                className="me-2"
              >
                Upload
              </Button>

              <Button
                color="secondary"
                onClick={openCamera}
              >
                Capture
              </Button>
            </div>


            {showWebcam && !selectedImage && (
              <div className="mt-4">
                <Webcam audio={false} ref={webcamRef} screenshotFormat="image/jpeg" width={200} height={200} className="avatar-md rounded-circle img-thumbnail" />
                <div className="flex gap-3 mt-3">
                  <Button color="success" onClick={captureImage}>Capture Image</Button>{" "}
                  <Button color="danger" onClick={cancelImage}>Cancel</Button>
                </div>
              </div>
            )}

            {selectedImage && (
              <div className="mt-4">
                <Button color="danger" onClick={cancelImage}>Remove Image</Button>
              </div>
            )}
          </div>

          <Row>
            <Col lg="12">
              <div className="mb-4">
                <Label>Select Machine</Label>
                <Input type="select" name="machineId" onChange={selectMachine} value={formData.machineId} required>
                  <option value="">Select machine</option>
                  {machineList.map((machine) => (
                    <option key={machine.id} value={machine.id}>
                      Machine# {machine.name || machine.machineNo || `Machine ${machine.id}`}
                    </option>
                  ))}
                </Input>
              </div>
            </Col>
            <Col lg="12">
              <div className="mb-4">
                <Label>Ticket Points</Label>
                <Input type="number" name="points" placeholder="Enter ticket points" onChange={handleChange} value={formData.points} required />
              </div>
            </Col>
            <Col lg="12">
              <div className="mb-4">
                <Label>Comments</Label>
                <Input type="textarea" name="comment" maxLength={200} value={formData.comment} onChange={handleTextareaChange} />
              </div>
            </Col>
          </Row>

          <div className="d-flex justify-content-start pt-4">
            <Button type="submit" color="primary" className="me-2">
              Update
            </Button>
            <Button type="button" color="secondary" onClick={handleReset}>
              Cancel
            </Button>
          </div>

        </form>
      </div>

      <Modal isOpen={showSuccessModal} toggle={() => setShowSuccessModal(false)}>
        <ModalHeader toggle={() => setShowSuccessModal(false)}>Success</ModalHeader>
        <ModalBody>Ticket has been updated successfully.</ModalBody>
      </Modal>
    </div>
  );
};

export default Updateticket;
