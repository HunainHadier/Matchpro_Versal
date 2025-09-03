import React, { useEffect, useState, useRef } from "react";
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
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { useParams, useNavigate } from "react-router-dom";

const UpdateCustomers = () => {
  const BASE_URL = process.env.REACT_APP_BASE_URL;
  const BASE_MEDIA_URL = process.env.REACT_APP_BASE_Media_URL;
  const { id } = useParams();
  const navigate = useNavigate();
  const { authorizationToken } = useAuth();

  const [formData, setFormData] = useState({
    id: "",
    nfcid: "",
    firstName: "",
    lastName: "",
    phone: "",
    dob: "",
    dlNumber: "",
    address: "",
    secondaddress: "",
    city: "",
    state: "",
    zip: "",
    points: "",
    comment: "",
    isActive: true,
  });

  const [photoFile, setPhotoFile] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [showWebcam, setShowWebcam] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const webcamRef = useRef(null);
  const [errors, setErrors] = useState({});
  const [scanningRfid, setScanningRfid] = useState(false);
  const [nfcData, setNfcData] = useState(null);


  const validateFields = () => {
    let newErrors = {};
    if (!formData.firstName.trim()) newErrors.firstName = "First Name is required";
    if (!formData.lastName.trim()) newErrors.lastName = "Last Name is required";
    if (!/^\d{10}$/.test(formData.phone)) newErrors.phone = "Enter valid 10-digit phone number";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  useEffect(() => {
    if (id) getCustomerById(id);
  }, [id]);

  const getCustomerById = async (customerId) => {
    try {
      const response = await fetch(
        `${BASE_URL}/getCustomerById?customerId=${customerId}`,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: authorizationToken,
          },
        }
      );
      const data = await response.json();

      setFormData({
        ...data,
        dob: data.dob || "",
        isActive: data.isActive !== undefined ? data.isActive : true,
      });

      if (data.photo) setSelectedImage(data.photo);
    } catch (error) {
      console.error("Fetch error:", error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSwitchChange = () => {
    setFormData((prev) => ({ ...prev, isActive: !prev.isActive }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPhotoFile(file);
      setSelectedImage(URL.createObjectURL(file));
      setShowWebcam(false);
    }
  };

  const captureImage = async () => {
    const imageSrc = webcamRef.current.getScreenshot();
    if (imageSrc) {
      const res = await fetch(imageSrc);
      const blob = await res.blob();
      const file = new File([blob], "captured.jpg", { type: "image/jpeg" });
      setPhotoFile(file);
      setSelectedImage(imageSrc);
      setShowWebcam(false);
    }
  };

  const cancelImage = () => {
    setPhotoFile(null);
    setSelectedImage(null);
    setShowWebcam(false);
  };

  const updateCustomer = async () => {
    if (!validateFields()) return;

    if (!formData.id) {
      console.error("Customer ID is missing. Cannot update.");
      return;
    }

    const form = new FormData();

    for (const key in formData) {
      const val = formData[key];
      // Skip empty strings
      if (val !== null && val !== undefined && val !== "") {
        form.append(key, val);
      } else if (key === "nfcid") {
        // Optional RFID send as null
        form.append(key, null);
      }
    }

    if (photoFile) {
      form.append("PhotoFile", photoFile);
    }

    try {
      const res = await fetch(`${BASE_URL}/updateCustomer`, {
        method: "PUT",
        headers: { Authorization: authorizationToken },
        body: form,
      });

      if (res.ok) {
        setShowSuccessModal(true);
        setTimeout(() => navigate("/customers"), 2000);
      } else {
        console.error("Update failed:", res.statusText);
      }
    } catch (error) {
      console.error("Update error:", error);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    updateCustomer();
  };

  const handleCancel = () => navigate(-1);

  const getImageSrc = () => {
    if (!selectedImage) return null;
    return selectedImage.startsWith("blob:")
      ? selectedImage
      : `${BASE_MEDIA_URL}${selectedImage}`;
  };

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
      <div
        className="bg-white shadow-lg rounded-3 p-4 w-100"
        style={{ maxWidth: "1000px", marginTop: "110px", marginBottom: "80px" }}
      >
        <h2 className="text-2xl font-semibold text-start mb-3">
          Update Customer
        </h2>

        <form onSubmit={handleSubmit} className="space-y-6" noValidate>
          {/* Image Section */}
          <div className="flex flex-col items-center mb-5">
            <div className="w-40 h-40 rounded-full overflow-hidden border-4 border-blue-400 flex justify-center items-center bg-blue-100">
              {getImageSrc() ? (
                <img
                  src={getImageSrc()}
                  alt="Preview"
                  className="avatar-md rounded-circle img-thumbnail object-cover w-full h-full"
                />
              ) : (
                <span className="text-gray-400 text-sm">No Image</span>
              )}
            </div>

            <div className="d-flex justify-content-start mt-3">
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
                onClick={() => setShowWebcam(true)}
              >
                Capture
              </Button>
            </div>


            {showWebcam && !selectedImage && (
              <div className="mt-4">
                <Webcam
                  ref={webcamRef}
                  audio={false}
                  screenshotFormat="image/jpeg"
                  width={200}
                  height={200}
                  className="avatar-md rounded-circle img-thumbnail"
                />
                <div className="mt-3 flex gap-3">
                  <Button color="success" onClick={captureImage}>
                    Capture
                  </Button>
                  <Button color="danger" onClick={cancelImage}>
                    Cancel
                  </Button>
                </div>
              </div>
            )}

            {selectedImage && (
              <div className="mt-3">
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
              <Input
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
              />
              {errors.firstName && <p className="text-danger">{errors.firstName}</p>}
            </Col>
            <Col lg="6" className="mb-3">
              <Label>Last Name *</Label>
              <Input
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
              />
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

            </Col>
            <Col lg="6" className="mb-3">
              <Label>Phone *</Label>
              <Input
                name="phone"
                value={formData.phone}
                maxLength={10}
                onChange={handleChange}
              />
              {errors.phone && <p className="text-danger">{errors.phone}</p>}
            </Col>
            <Col lg="6" className="mb-3">
              <Label>Date of Birth</Label>
              <DatePicker
                selected={formData.dob ? new Date(formData.dob) : null}
                onChange={(date) =>
                  setFormData((prev) => ({
                    ...prev,
                    dob: date ? date.toISOString() : "",
                  }))
                }
                className="form-control"
                dateFormat="dd-MM-yyyy"
              />
            </Col>
            <Col lg="6" className="mb-3">
              <Label>DL Number</Label>
              <Input
                name="dlNumber"
                value={formData.dlNumber}
                onChange={handleChange}
              />
            </Col>
            <Col lg="6" className="mb-3">
              <Label>Address</Label>
              <Input
                name="address"
                value={formData.address}
                onChange={handleChange}
              />
            </Col>
            <Col lg="6" className="mb-3">
              <Label>Second Address</Label>
              <Input
                name="secondaddress"
                value={formData.secondaddress}
                onChange={handleChange}
              />
            </Col>
            <Col lg="6" className="mb-3">
              <Label>City</Label>
              <Input
                name="city"
                value={formData.city}
                onChange={handleChange}
              />
            </Col>
            <Col lg="6" className="mb-3">
              <Label>State</Label>
              <Input
                name="state"
                value={formData.state}
                onChange={handleChange}
              />
            </Col>
            <Col lg="6" className="mb-3">
              <Label>Zip</Label>
              <Input
                name="zip"
                value={formData.zip}
                onChange={handleChange}
                maxLength={5}
              />
            </Col>
            <Col lg="12" className="mb-3">
              <Label>Comment</Label>
              <Input
                type="textarea"
                value={formData.comment}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    comment: e.target.value,
                  }))
                }
              />
            </Col>
            <Col lg="12" className="mb-3 d-flex align-items-center gap-2">
              <Label>Is Active</Label>
              <Switch
                onChange={handleSwitchChange}
                checked={formData.isActive}
                uncheckedIcon={false}
                checkedIcon={false}
              />
            </Col>

            {/* Buttons */}
            <Col lg="6" className="d-flex gap-2 mt-4">
              <Button type="submit" color="primary">
                Update
              </Button>
              <Button color="danger" onClick={handleCancel}>
                Cancel
              </Button>
            </Col>
          </Row>
        </form>

        <Modal isOpen={showSuccessModal} centered>
          <ModalHeader>Customer Updated</ModalHeader>
          <ModalBody>Customer has been updated successfully!</ModalBody>
        </Modal>
      </div>
    </div>
  );
};

export default UpdateCustomers;
