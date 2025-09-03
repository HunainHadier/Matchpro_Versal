import React, { useState, useEffect, useRef } from "react";
import { Row, Col, Input, Label, Button, Modal, ModalHeader, ModalBody, } from "reactstrap";
import Select from "react-select";
import Webcam from "react-webcam";
import { useAuth } from "store/auth";
import { useNavigate, useParams } from "react-router-dom";

const EditDrawings = () => {
  const { id } = useParams(); // ✅ Get the ID from the URL
  const [formData, setFormData] = useState({
    machineId: "",
    customerid: "",
    points: "",
    photo: "",
    comment: "",
    typeid: "2",
  });

  const BASE_URL = process.env.REACT_APP_BASE_URL;
  const { authorizationToken, clientId, locationId, userId } = useAuth();
  const [textcount, setTextCount] = useState(0);
  const [textareabadge, setTextAreaBadge] = useState(false);
  const navigate = useNavigate();
  const max_len = 225;
  const [selectedImage, setSelectedImage] = useState(null);
  const [showWebcam, setShowWebcam] = useState(false);
  const webcamRef = useRef(null);
  const [customerList, setCustomerList] = useState([]);
  const [machineList, setMachineList] = useState([]);
  const [selectedMachine, setSelectedMachine] = useState(null);
  const [modal, setModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  useEffect(() => {

    getDrawingDetails();
  }, []);

  useEffect(() => {
    const getCustomerList = async () => {
      try {
        const response = await fetch(`${BASE_URL}/GetCustomerList`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: authorizationToken,
            clientId,
            locationId,
          },
        });

        if (!response.ok) {
          throw new Error('Network response was not ok');
        }

        const data = await response.json();

        const formattedData = data.map((item) => ({
          value: item.id, // Use ID for the value
          label: `${item.firstName} ${item.lastName} (${item.phone})`, // Show both name and phone number
          phone: item.phone, // Add phone number for searching
        }));

        setCustomerList(formattedData);
      } catch (error) {
        console.error('Error fetching customer list:', error);
      }
    };

    getCustomerList();
  }, [BASE_URL, authorizationToken, clientId, locationId]);



  const getDrawingDetails = async () => {
    try {
      const response = await fetch(`${BASE_URL}/GetPromotionById?id=${id}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: authorizationToken,
          clientId,
          locationId,
          userId,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setFormData({
          machineId: data.machineId || "",
          customerid: data.customerid || "",
          points: data.points || "",
          photo: data.photo || "",
          comment: data.comment || "",
          typeid: data.typeid || "2",
        });
        setSelectedImage(data.photo || null);
      } else {
        console.error("Failed to fetch drawing details");
      }
    } catch (error) {
      console.error("Error fetching drawing details:", error);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64Image = reader.result;
        setSelectedImage(base64Image);
        setFormData((prev) => ({ ...prev, photo: base64Image }));
      };
      reader.readAsDataURL(file);
      setShowWebcam(false);
    }
  };

  const captureImage = () => {
    const imageSrc = webcamRef.current.getScreenshot();
    setSelectedImage(imageSrc);
    setFormData((prev) => ({ ...prev, photo: imageSrc }));
    setShowWebcam(false);
  };

  const openCamera = () => {
    setSelectedImage(null);
    setShowWebcam(true);
  };

  const cancelImage = () => {
    setSelectedImage(null);
    setShowWebcam(false);
  };

  const handleRoleChange = (selectedOption) => {
    setFormData((prev) => ({
      ...prev,
      customerid: selectedOption ? selectedOption.value : "",
    }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.points || !formData.machineId || !formData.customerid || !formData.comment) {
      alert("Please fill all required fields");
      return;
    }

    try {
      const response = await fetch(`${BASE_URL}/UpdatePromotion?promotionId=${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: authorizationToken,
          clientId,
          locationId,
          userId,
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setShowSuccessModal(true);

        // Redirect after 2 seconds
        setTimeout(() => {
          navigate("/drawingtable");
        }, 2000);

      } else {
        console.error("Update failed");
      }
    } catch (error) {
      console.error("Error:", error);
    }
  };


  useEffect(() => {
    const getMachineList = async () => {
      try {
        const response = await fetch(`${BASE_URL}/GetMachineList`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: authorizationToken,
            clientId,
            locationId,
          },
        });

        if (!response.ok) throw new Error("Network error");
        const data = await response.json();
        setMachineList(data);
      } catch (error) {
        console.error("Error fetching machine list:", error);
      }
    };

    getMachineList();
  }, [BASE_URL, authorizationToken, clientId, locationId]);

  const selectMachine = (e) => {
    const selectedId = e.target.value;
    setSelectedMachine(machineList.find((m) => m.id.toString() === selectedId));
    setFormData((prev) => ({
      ...prev,
      machineId: selectedId,
    }));
  };

  // Custom search filter for the Select dropdown
  const filterCustomerOptions = (option, searchText) => {
    const searchLower = searchText ? searchText.toLowerCase() : '';
    const labelMatch =
      option.label && option.label.toLowerCase().includes(searchLower);
    const phoneMatch =
      option.phoneNumber && option.phoneNumber.toLowerCase().includes(searchLower);

    return labelMatch || phoneMatch;
  };

  return (
    <div className="d-flex justify-content-center bg-gray-50 min-h-screen">
      <div className="bg-white shadow-lg rounded-3 p-4 w-100" style={{ maxWidth: "1000px", marginTop: "110px", marginBottom: "80px" }}>
        <h2 className="text-2xl font-semibold text-start mb-3">Update Drawing</h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Image Section */}
          <div className="flex flex-col items-center mb-5">
            <div className="w-40 h-40 rounded-full overflow-hidden border-4 border-blue-400 flex justify-center items-center bg-blue-100">
              {selectedImage ? (
                <img src={selectedImage} alt="Captured" className="avatar-md rounded-circle img-thumbnail" />
              ) : (
                <span className="text-gray-400 text-sm text-center px-2">Camera feed placeholder</span>
              )}
            </div>

            {/* Buttons for Upload/Capture */}
            <div className="mt-4 flex gap-3">
              <Input type="file" id="fileUpload" accept="image/*" onChange={handleFileChange} style={{ display: "none" }} />
              <Button color="primary" onClick={() => document.getElementById("fileUpload").click()}> Switch Camera </Button>{" "}
              <Button color="secondary" onClick={openCamera}> Capture </Button>
            </div>

            {/* Webcam Preview */}
            {showWebcam && !selectedImage && (
              <div className="mt-4">
                <Webcam audio={false} ref={webcamRef} screenshotFormat="image/jpeg" width={200} height={200} className="avatar-md rounded-circle img-thumbnail" />
                <div className="flex gap-3 mt-3">
                  <Button color="success" onClick={captureImage}> Capture Image </Button>{" "}
                  <Button color="danger" onClick={cancelImage}> Cancel  </Button>
                </div>
              </div>
            )}

            {/* Image Preview with Cancel */}
            {selectedImage && (
              <div className="mt-4"> <Button color="danger" onClick={cancelImage}> Remove Image </Button> </div>
            )}
          </div>

          <Row>
            <Col lg="12">
              <div className="mb-4">
                <Label>Select Customer</Label>
                <Select value={customerList.find((option) => option.value === formData.customerid) || null}
                  onChange={handleRoleChange} options={customerList} classNamePrefix="select1-selection" placeholder="Select a Customer" required filterOption={filterCustomerOptions} />
              </div>
            </Col>
            <Col lg="12">
              <div className="mb-4">
                <Label>Select Machine</Label>
                <Input type="select" name="machineId" onChange={selectMachine} value={formData.machineId} required
                >
                  <option value="">Select machine</option>
                  {machineList.map((machine) => (
                    <option key={machine.id} value={machine.id}>
                      {machine.machineName || machine.machineNo || `Machine ${machine.name}`}
                    </option>
                  ))}
                </Input>
              </div>
            </Col>
            <Col lg="12">
              <div className="mb-4">
                <Label>Points</Label>
                <Input type="number" name="points" placeholder="Enter Points" value={formData.points} onChange={handleChange} required />
              </div>
            </Col>
            <Col lg="12">
              <div className="mb-4">
                <Label>Comments</Label>
                <Input type="textarea" placeholder="Type your comments here" onChange={textareachange} maxLength={max_len} rows="3" value={formData.comment}  />
              </div>
            </Col>
          </Row>

          <div className="flex justify-end gap-4 pt-4">
            <Button type="submit" color="primary">  Update </Button>{" "}
            <Button type="reset" color="secondary" onClick={() => setFormData({ machineId: "", customerid: "", points: "", photo: "", comment: "", typeid: "2", })}  >
              Cancel </Button>
          </div>
        </form>
      </div>
      {/* Success Confirmation Modal */}
      <Modal isOpen={showSuccessModal} toggle={() => setShowSuccessModal(false)}>
        <ModalHeader toggle={() => setShowSuccessModal(false)}>Success</ModalHeader>
        <ModalBody>
          Drawing has been updated successfully.
        </ModalBody>

      </Modal>
    </div >
  );
};

export default EditDrawings;