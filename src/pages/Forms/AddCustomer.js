
import React, { useState, useRef } from "react";
import {
  Row,
  Col,
  Input,
  Label,
  Button,
  Modal,
  ModalHeader,
  ModalBody,
} from "reactstrap";
import Switch from "react-switch";
import { useAuth } from "store/auth";
import Webcam from "react-webcam";
import { toast } from "react-toastify";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { useNavigate } from "react-router-dom";

const AddCustomer = () => {
  const BASE_URL = process.env.REACT_APP_BASE_URL;
  const navigate = useNavigate();
  const webcamRef = useRef(null);
  const max_len = 225;

  const { authorizationToken, clientId, locationId, userId } = useAuth();

  const [formData, setFormData] = useState({
    id: "",
    nfcid: "",
    firstName: "",
    lastName: "",
    phone: "",
    dob: "",
    dlnumber: "",
    address: "",
    secondaddress: "",
    city: "",
    state: "",
    zip: "",
    comment: "",
    photo: "",
    points: "",
    isActive: true,
    isVerified: false,
  });

  const [selectedImage, setSelectedImage] = useState(null);
  const [showWebcam, setShowWebcam] = useState(false);
  const [errors, setErrors] = useState({});
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [scanningRfid, setScanningRfid] = useState(false);
  const [nfcData, setNfcData] = useState(null);
  const [errorModal, setErrorModal] = useState({ show: false, message: "" });

  const validateFields = () => {
    let newErrors = {};
    if (!formData.firstName.trim()) newErrors.firstName = "First Name is required";
    if (!formData.lastName.trim()) newErrors.lastName = "Last Name is required";
    if (!/^\d{10}$/.test(formData.phone)) newErrors.phone = "Enter valid 10-digit phone number";
    // ✅ Sirf required check

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const compressImage = (imageBase64, maxWidth = 300, quality = 0.6) => {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = imageBase64;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const scale = maxWidth / img.width;
        const width = maxWidth;
        const height = img.height * scale;
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        const compressedDataUrl = canvas.toDataURL("image/jpeg", quality);
        resolve(compressedDataUrl);
      };
    });
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64Image = reader.result;
        const compressedImage = await compressImage(base64Image);
        setSelectedImage(compressedImage);
        setFormData((prev) => ({ ...prev, photo: compressedImage }));
      };
      reader.readAsDataURL(file);
      setShowWebcam(false);
    }
  };

  const captureImage = async () => {
    const imageSrc = webcamRef.current.getScreenshot();
    if (imageSrc) {
      const compressedImage = await compressImage(imageSrc);
      setSelectedImage(compressedImage);
      setFormData((prev) => ({ ...prev, photo: compressedImage }));
      setShowWebcam(false);
    }
  };

  // const saveCustomer = async () => {
  //   try {
  //     const form = new FormData();

  //     // Add all fields
  //     Object.keys(formData).forEach((key) => {
  //       if (key !== "photo") {
  //         form.append(key, formData[key] || "");
  //       }
  //     });

  //     // Convert base64 to file and append
  //     if (selectedImage) {
  //       const blob = await (await fetch(selectedImage)).blob();
  //       const file = new File([blob], "photo.jpg", { type: "image/jpeg" });
  //       form.append("photoFile", file);
  //     }

  //     const response = await fetch(`${BASE_URL}/SaveCustomer`, {
  //       method: "POST",
  //       headers: {
  //         Authorization: authorizationToken,
  //         clientId,
  //         locationId,
  //         userId,
  //       },
  //       body: form,
  //     });

  //     if (response.ok) {
  //       toast.success("User added successfully");
  //       setShowSuccessModal(true);
  //       setTimeout(() => navigate("/customers"), 2000);
  //     } else {
  //       toast.error("Failed to add user");
  //     }
  //   } catch (err) {
  //     console.error("Save error:", err);
  //     toast.error("Error occurred");
  //   }
  // };

const saveCustomer = async () => {
  try {
    const form = new FormData();

    // ✅ Handle all fields, including booleans properly
    Object.keys(formData).forEach((key) => {
      if (key !== "photo") {
        // 👇 Handle boolean fields (isActive, isVerified)
        if (key === "isActive" || key === "isVerified") {
          form.append(key, formData[key].toString()); // "true" or "false"
        } 
        // 👇 Handle other fields
        else {
          form.append(key, formData[key] || "");
        }
      }
    });

    // Convert and append image if selected
    if (selectedImage) {
      const blob = await (await fetch(selectedImage)).blob();
      const file = new File([blob], "photo.jpg", { type: "image/jpeg" });
      form.append("photoFile", file);
    }

    const response = await fetch(`${BASE_URL}/SaveCustomer`, {
      method: "POST",
      headers: {
        Authorization: authorizationToken,
        clientId,
        locationId,
        userId,
      },
      body: form,
    });

    const data = await response.json();

    if (response.ok) {
      toast.success("User added successfully");
      setShowSuccessModal(true);
      setTimeout(() => navigate("/customers"), 2000);
    } else {
      setErrorModal({ show: true, message: data.message || "Failed to add user" });
    }
  } catch (err) {
    console.error("Save error:", err);
    setErrorModal({ show: true, message: err.message || "Error occurred" });
  }
};


  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const textareachange = (e) => {
    setFormData((prev) => ({ ...prev, comment: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (validateFields()) {
      await saveCustomer();
    } else {
      toast.error("Please fix the errors before submitting");
    }
  };


  const openCamera = () => {
    setSelectedImage(null);
    setShowWebcam(true);
  };

  const cancelImage = () => {
    setSelectedImage(null);
    setShowWebcam(false);
  };

  const handleSwitchChange = () => {
    setFormData((prev) => ({ ...prev, isActive: !prev.isActive }));
  };

  const handleCancel = () => navigate(-1);

 const handleScanRfid = async () => {
    setScanningRfid(true);

    try {
      // Check if NFC is available in the current browser
      if (!('NDEFReader' in window)) {
        errors.nfcid = 'Web NFC is not supported in this browser.';
        setScanningRfid(false);
        return;
      }

      // Create an NDEFReader instance
      const ndef = new NDEFReader();

      // Start scanning for NFC tags
      await ndef.scan();
      console.log('NFC scan started successfully');

      // Add an event listener for when an NFC tag is detected
      ndef.addEventListener('reading', ({ message, serialNumber }) => {
        console.log('NFC Tag read:', { message, serialNumber });
        setNfcData(serialNumber);

        // Convert serialNumber to integer
        let hexaCode = serialNumber.replace(/:/g, "");
        const nfcIdInt = parseInt(hexaCode, 16);

        setFormData((prev) => ({ ...prev, nfcid: nfcIdInt }));
        setScanningRfid(false);

        // // Process the NDEF message records
        // for (const record of message.records) {
        //   console.log('Record type:', record.recordType);
        //   console.log('Record data:', record.data);
        //   console.log('Record id:', record.id);
        // }
      });
    } catch (err) {
      setScanningRfid(false);
      errors.nfcid = "Error reading NFC tag.";
    }
  };



  return (
    <div className="d-flex justify-content-center bg-gray-50 min-h-screen">
      <div className="bg-white shadow-lg rounded-3 p-4 w-100" style={{ maxWidth: "1000px", marginTop: "110px", marginBottom: "80px" }}>
        <h2 className="text-2xl font-semibold text-start mb-3">Customers Details Form</h2>
        <form onSubmit={handleSubmit} className="space-y-6" autoComplete="off" noValidate>
          {/* Image & Webcam */}
          <div className="flex flex-col items-center mb-5">
            <div className="w-40 h-40 rounded-full overflow-hidden border-4 border-blue-300 flex justify-center items-center bg-blue-200">
              {selectedImage ? (
                <img src={selectedImage} alt="Captured" className="avatar-md rounded-circle img-thumbnail" />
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
                <Webcam
                  audio={false}
                  ref={webcamRef}
                  screenshotFormat="image/jpeg"
                  width={200}
                  height={200}
                  className="avatar-md rounded-circle img-thumbnail"
                />
                <div className="flex gap-3 mt-3">
                  <Button color="success" onClick={captureImage}>
                    Capture Image
                  </Button>
                  <Button color="danger" onClick={cancelImage}>
                    Cancel
                  </Button>
                </div>
              </div>
            )}
            {selectedImage && (
              <div className="mt-4">
                <Button color="danger" onClick={cancelImage}>
                  Remove Image
                </Button>
              </div>
            )}
          </div>

          {/* Form Fields */}
          <Row>
            <Col lg="6" className="mb-3">
              <Label>First Name *</Label>
              <Input name="firstName" value={formData.firstName} onChange={handleChange} required />
              {errors.firstName && <p className="text-danger">{errors.firstName}</p>}
            </Col>
            <Col lg="6" className="mb-3">
              <Label>Last Name *</Label>
              <Input name="lastName" value={formData.lastName} onChange={handleChange} required />
              {errors.lastName && <p className="text-danger">{errors.lastName}</p>}
            </Col>
            <Col lg="6" className="mb-3">
              <div className="d-flex justify-content-between mb-2">
                <Label>RFID</Label>
                <Button color="info" onClick={handleScanRfid}>
                  {scanningRfid ? "Scanning..." : "Scan RFID"}
                </Button>
              </div>

              <Input
                name="nfcid"
                type="number"
                value={formData.nfcid}
                onChange={handleChange}
              />
              {errors.nfcid && <p className="text-danger">{errors.nfcid}</p>}
            </Col>

            <Col lg="6" className="mb-3">
              <Label>Phone *</Label>
              <Input
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={(e) => {
                  // Sirf digits allow karo aur max 10 digits
                  const val = e.target.value.replace(/\D/g, "").slice(0, 10);
                  handleChange({ target: { name: "phone", value: val } });
                }}
                maxLength={10} // ✅ 10 digits max
                required
              />
              {errors.phone && <p className="text-danger">{errors.phone}</p>}
            </Col>

            <Col lg="6" className="mb-3">
              <Label>Date of Birth</Label>
              <DatePicker
                selected={formData.dob ? new Date(formData.dob) : null}
                onChange={(date) => setFormData((prev) => ({ ...prev, dob: date ? date.toISOString() : "" }))}
                dateFormat="dd-MM-yyyy"
                className="form-control"
              />
            </Col>
            <Col lg="6" className="mb-3">
              <Label>Driving License</Label>
              <Input name="dlnumber" value={formData.dlnumber} onChange={handleChange} />
            </Col>
            <Col lg="6" className="mb-3">
              <Label>Address</Label>
              <Input name="address" value={formData.address} onChange={handleChange} />
            </Col>
            <Col lg="6" className="mb-3">
              <Label>Second Address</Label>
              <Input name="secondaddress" value={formData.secondaddress} onChange={handleChange} />
            </Col>
            <Col lg="6" className="mb-3">
              <Label>City</Label>
              <Input name="city" value={formData.city} onChange={handleChange} />
            </Col>
            <Col lg="6" className="mb-3">
              <Label>State</Label>
              <Input name="state" value={formData.state} onChange={handleChange} />
            </Col>
            <Col lg="6" className="mb-3">
              <Label>Zip</Label>
              <Input name="zip" value={formData.zip} onChange={handleChange} maxLength={5} />
            </Col>
            <Col lg="12" className="mb-3">
              <Label>Comment</Label>
              <textarea
                name="comment"
                value={formData.comment}
                onChange={textareachange}
                rows={3}
                className="form-control"
                maxLength={max_len}
              />
              <div className="text-sm text-muted">{formData.comment.length} / {max_len}</div>
            </Col>
          </Row>

          <div className="mb-4 d-flex align-items-center gap-2">
            <Label>Is Active</Label>
            <Switch onChange={handleSwitchChange} checked={formData.isActive} />
          </div>

          <div className="d-flex justify-content-start">
            <Button
              color="primary"
              type="submit"
              className="me-2"
            >
              Submit
            </Button>
            <Button
              type="button"
              color="secondary"
              onClick={handleCancel}
            >
              Cancel
            </Button>
          </div>


          <Modal isOpen={showSuccessModal} centered>
            <ModalHeader>Customer Added</ModalHeader>
            <ModalBody>Customer has been added successfully!</ModalBody>
          </Modal>

          <Modal isOpen={errorModal.show} centered toggle={() => setErrorModal({ ...errorModal, show: false })}>
            <ModalHeader>Error</ModalHeader>
            <ModalBody>{errorModal.message}</ModalBody>
          </Modal>

        </form>
      </div>
    </div>
  );


};

export default AddCustomer;
