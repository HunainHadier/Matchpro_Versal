import React, { useState, useRef, useEffect } from "react";
import { Row, Col, Input, Label, Button, Modal, ModalHeader, ModalBody, } from "reactstrap";
import Select from "react-select";
import Webcam from "react-webcam";
import { useAuth } from "store/auth";
import { useNavigate } from "react-router-dom";

const AddBonusDetails = () => {
  const { authorizationToken, clientId, locationId, userId } = useAuth();
  const navigate = useNavigate();
  const BASE_URL = process.env.REACT_APP_BASE_URL;

  const [customerList, setCustomerList] = useState([]);
  const [formData, setFormData] = useState({
    points: "",
    machineId: "",
    photo: "",
    comment: "",
    typeId: "3",
    customerId: "",
  });

  const [selectedImage, setSelectedImage] = useState(null);
  const [showWebcam, setShowWebcam] = useState(false);
  const [textareabadge, setTextAreaBadge] = useState(false);
  const [textcount, setTextCount] = useState(0);
  const [machineList, setMachineList] = useState([]);
  const webcamRef = useRef(null);
  const max_len = 200;
    const [modal, setModal] = useState(false);
    const [showSuccessModal, setShowSuccessModal] = useState(false);
  

  useEffect(() => {
    getMachineList();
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
          value: item.id,
          label: `${item.firstName} ${item.lastName} (${item.phone})`,
          phone: item.phone,
        }));

        setCustomerList(formattedData);
      } catch (error) {
        console.error('Error fetching customer list:', error);
      }
    };

    getCustomerList();
  }, [BASE_URL, authorizationToken, clientId, locationId]);

  const filterCustomerOptions = (option, searchText) => {
    const searchLower = searchText ? searchText.toLowerCase() : '';
    const labelMatch = option.label && option.label.toLowerCase().includes(searchLower);
    const phoneMatch = option.phone && option.phone.toLowerCase().includes(searchLower);

    return labelMatch || phoneMatch;
  };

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

  const handleCustomerChange = (selectedOption) => {
    setFormData(prev => ({
      ...prev,
      customerId: selectedOption.value,
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64Image = reader.result;
        setSelectedImage(base64Image);
        setFormData(prev => ({ ...prev, photo: base64Image }));
      };
      reader.readAsDataURL(file);
      setShowWebcam(false);
    }
  };

  const openCamera = () => {
    setSelectedImage(null);
    setShowWebcam(true);
  };

  const captureImage = () => {
    const imageSrc = webcamRef.current.getScreenshot();
    setSelectedImage(imageSrc);
    setFormData(prev => ({ ...prev, photo: imageSrc }));
    setShowWebcam(false);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleTextareaChange = (e) => {
    const text = e.target.value;
    setFormData(prev => ({ ...prev, comment: text }));
    setTextAreaBadge(text.length > 0);
    setTextCount(text.length);
  };

  const savePromotion = async () => {
    try {
      const response = await fetch(`${BASE_URL}/SavePromotion`, {
        method: "POST",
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
        const data = await response.json();
        console.log("Success:", data);
        setShowSuccessModal(true);
  
        // Redirect after 2 seconds
        setTimeout(() => {
          navigate("/bonus-table");
        }, 2000);
       
      } else {
        console.error("Failed to save promotion");
      }
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { points, machineId, customerId, comment } = formData;
    if (!points || !machineId || !customerId || !comment) {
      alert("Please fill all required fields");
      return;
    }
    savePromotion();
  };

  const cancelImage = () => {
    setSelectedImage(null);
    setShowWebcam(false);
  };

  const handleReset = () => {
    setFormData({
      points: "",
      machineId: "",
      photo: "",
      comment: "",
      typeId: "3",
      customerId: "",
    });
    setSelectedImage(null);
    setTextAreaBadge(false);
    setTextCount(0);
    setShowWebcam(false);
  };

  const handleRoleChange = (selectedOption) => {
    setFormData((prev) => ({
      ...prev,
      customerId: selectedOption ? selectedOption.value : "",
    }));
    console.log("Selected Customer ID:", selectedOption ? selectedOption.value : null);
  };

  return (
    <div className="d-flex justify-content-center bg-gray-50 min-h-screen">
      <div className="bg-white shadow-lg rounded-3 p-4 w-100" style={{ maxWidth: "1000px", marginTop: "110px", marginBottom: "80px" }}>
        <h2 className="text-2xl font-semibold text-start mb-3">Bonus Form</h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex flex-col items-center mb-5">
            <div className="w-40 h-40 rounded-full overflow-hidden border-4 border-blue-300 flex justify-center items-center bg-blue-200">
              {selectedImage ? (
                <img src={selectedImage} alt="Captured" className="avatar-md rounded-circle img-thumbnail" />
              ) : (
                <span className="text-gray-400 text-sm text-center px-2">Camera feed placeholder</span>
              )}
            </div>

            <div className="mt-4 flex gap-3">
              <Input type="file" id="fileUpload" accept="image/*" onChange={handleFileChange} style={{ display: "none" }} />
              <Button color="primary" onClick={() => document.getElementById("fileUpload").click()}>Switch Camera</Button>{" "}
              <Button color="secondary" onClick={openCamera}>Capture</Button>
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
                <Label>Select Customer</Label>
                <Select
                  value={customerList.find((option) => option.value === formData.customerId) || null}
                  onChange={handleRoleChange} options={customerList} classNamePrefix="select1-selection" placeholder="Select a Customer" required filterOption={filterCustomerOptions}
                />
              </div>
              </Col>
              <Col lg="12">
              <div className="mb-4">
                <Label>Select Machine</Label>
                <Input type="select" name="machineId" onChange={handleInputChange} value={formData.machineId} required>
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
                <Input type="number" name="points" value={formData.points} onChange={handleInputChange} required />
              </div>
            </Col>

              <Col lg="12">
              <div className="mb-4">
                <Label>Comments</Label>
                <Input type="textarea" name="comment" rows="3" maxLength={max_len} value={formData.comment} onChange={handleTextareaChange} />
              </div>
            </Col>
          </Row>

          <div className="flex justify-end gap-4 pt-4">
            <Button color="primary" type="submit" >Submit</Button>{" "}
            <Button color="secondary" type="button" onClick={handleReset}>Cancel</Button>
          </div>
        </form>
      </div>
        {/* Success Confirmation Modal */}
        <Modal isOpen={showSuccessModal} toggle={() => setShowSuccessModal(false)}>
        <ModalHeader toggle={() => setShowSuccessModal(false)}>Success</ModalHeader>
        <ModalBody>
          Bonus has been Add successfully.
        </ModalBody>

      </Modal>
    </div>
  );
};

export default AddBonusDetails;
