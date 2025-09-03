import React, { useState, useEffect, useRef } from "react";
import { Row, Col, Input, Label, Button,  Modal, ModalHeader, ModalBody, } from "reactstrap";
import Select from "react-select";
import Webcam from "react-webcam";
import { useNavigate } from "react-router-dom";
import { useAuth } from "store/auth";

const AddRaffleDetails = () => {
  const [formData, setFormData] = useState({
    machineid: "",
    customerid: "", // Store customer ID here
    points: "",
    photo: "",
    comment: "",
    typeid: "1",
  });

  const BASE_URL = process.env.REACT_APP_BASE_URL;
  const { authorizationToken, clientId, locationId, userId } = useAuth();
  const [textcount, setTextCount] = useState(0);
  const [textareabadge, setTextAreaBadge] = useState(false);
  const max_len = 225;
  const [selectedImage, setSelectedImage] = useState(null);
  const [showWebcam, setShowWebcam] = useState(false);
  const webcamRef = useRef(null);
  const [customerList, setCustomerList] = useState([]);
  const navigate = useNavigate();
  const [machineList, setMachineList] = useState([]);
  const [selectedMachine, setSelectedMachine] = useState(null);
 const [modal, setModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);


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
          label: `${item.firstName} ${item.lastName} (${item.phone})`,
          // Show both name and phone number
          phone: item.phone, // Add phone number for searching
        }));

        setCustomerList(formattedData);
      } catch (error) {
        console.error('Error fetching customer list:', error);
      }
    };

    getCustomerList();
  }, [BASE_URL, authorizationToken, clientId, locationId]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64Image = reader.result; // base64 image string
        setSelectedImage(base64Image);
        setFormData((prev) => ({ ...prev, photo: base64Image })); // Store base64 image in form data
      };
      reader.readAsDataURL(file); // Convert file to base64
      setShowWebcam(false); // Hide webcam
    }
  };

  // For webcam capture
  const captureImage = () => {
    const imageSrc = webcamRef.current.getScreenshot(); // Get image from webcam
    setSelectedImage(imageSrc);
    setFormData((prev) => ({ ...prev, photo: imageSrc })); // Store captured image as base64 string
    setShowWebcam(false); // Hide webcam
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
    // Store customer ID (not name) in selectcustomers field
    setFormData((prev) => ({
      ...prev,
      customerid: selectedOption ? selectedOption.value : "", // Store ID here
    }));
    console.log("Selected Customer ID:", selectedOption ? selectedOption.value : null);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  function textareachange(event) {
    const count = event.target.value.length;
    setTextAreaBadge(count > 0);
    setTextCount(count);
    setFormData((prev) => ({
      ...prev,
      comment: event.target.value,
    }));
  }


  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.machineId || !formData.customerid) { // Check for customer ID
      alert("Please fill in all required fields.");
      return;
    }

    const requestData = {
      machineid: formData.machineId,
      customerid: formData.customerid, // Send ID to backend
      points: formData.points,
      photo: formData.photo,
      comment: formData.comment,
      typeid: 1,
    };

    try {
      const response = await fetch(`${BASE_URL}/SavePromotion`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: authorizationToken,
          clientId,
          locationId,
          userId,
        },
        body: JSON.stringify(requestData),
      });

      if (!response.ok) {
        throw new Error('Network response was not ok');
      }

      const responseData = await response.json();
      setShowSuccessModal(true);
  
      // Redirect after 2 seconds
      setTimeout(() => {
        navigate("/raffle");
      }, 2000);
      
      console.log('Response Data:', responseData);
    } catch (error) {
      console.error('Error submitting form:', error);

    }
  };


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

    // Check if option.label and option.phoneNumber exist before calling toLowerCase
    const labelMatch =
      option.label && option.label.toLowerCase().includes(searchLower);
    const phoneMatch =
      option.phoneNumber && option.phoneNumber.toLowerCase().includes(searchLower);

    return labelMatch || phoneMatch;
  };
  
  return (
    <div className="d-flex justify-content-center bg-gray-50 min-h-screen">
      <div className="bg-white shadow-lg rounded-3 p-4 w-100" style={{ maxWidth: "1000px", marginTop: "110px", marginBottom: "80px" }}>
        <h2 className="text-2xl font-semibold text-start mb-3">Raffle Winning Details</h2>
        <form onSubmit={handleSubmit} className="space-y-6">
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
              <div className="mt-4 "> <Button color="danger" onClick={cancelImage}> Remove Image </Button> </div>
            )}
          </div>

          <Row>
            <Col lg="12">
              <div className="mb-4">
                <Label>Select Customer</Label>
                <Select value={customerList.find((option) => option.value === formData.customerid) || null}
                  onChange={handleRoleChange}  options={customerList} classNamePrefix="select1-selection"  placeholder="Select a Customer" required filterOption={filterCustomerOptions} />
              </div>
              </Col>
              <Col lg="12">
              <div className="mb-4">
                <Label>Select Machine</Label>
                <Input type="select" name="machineId" onChange={selectMachine} value={formData.machineId} required >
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
                <Label>Prize Type</Label>
                <Input type="text" name="prizetype" placeholder="Enter Prize Type" value={formData.prizetype} onChange={handleChange} disabled />
              </div>
            </Col>
              <Col lg="12">
              <div className="mb-4">
                <Label>Points</Label>
                <Input type="number" name="points" placeholder="Enter Points" value={formData.points} onChange={handleChange} required />
              </div>
            </Col>
            <Col className="lg-12">
              <div className="mb-4">
                <Label>Comments</Label>
                <Input type="textarea" name="textarea" placeholder="Type your comments here" onChange={textareachange} maxLength={max_len} rows="3" value={formData.comment}  />
              </div>
            </Col>
          </Row>
          <div className="flex justify-end gap-4 pt-4">
            <Button type="submit" color="primary">  Submit  </Button>{" "}
            <Button type="reset" color="secondary" onClick={() => setFormData({ prizetype: "", machinenumber: "", customerid: "", points: "", photo: "", })} >
              Cancel
            </Button>
          </div>

        </form>
      </div>
 {/* Success Confirmation Modal */}
      <Modal isOpen={showSuccessModal} toggle={() => setShowSuccessModal(false)}>
        <ModalHeader toggle={() => setShowSuccessModal(false)}>Success</ModalHeader>
        <ModalBody>
          Raffle has been Add successfully.
        </ModalBody>

      </Modal>

    </div>
  );
};

export default AddRaffleDetails;