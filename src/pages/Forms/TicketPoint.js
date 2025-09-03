import React, { useState, useRef } from "react";
import { Row, Col, Input, Label, Button } from "reactstrap";
import Webcam from "react-webcam";

const TicketPoint = () => {
  const [formData, setFormData] = useState({
    amounts: "",
    machinenumber: "",
  });

  const [selectedImage, setSelectedImage] = useState(null);
  const [showWebcam, setShowWebcam] = useState(false);
  const webcamRef = useRef(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Function to handle file selection
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedImage(URL.createObjectURL(file));
      setShowWebcam(false); // Hide webcam if a file is selected
    }
  };

  // Function to capture image from webcam
  const captureImage = () => {
    const imageSrc = webcamRef.current.getScreenshot();
    setSelectedImage(imageSrc);
    setShowWebcam(false);
  };

  // Function to show webcam when "Capture" button is clicked
  const openCamera = () => {
    setSelectedImage(null); // Remove selected file if webcam is used
    setShowWebcam(true);
  };

  // Function to cancel captured or selected image
  const cancelImage = () => {
    setSelectedImage(null);
    setShowWebcam(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Form Submitted", formData);
  };

  return (
    <div className="d-flex justify-content-center bg-gray-50 min-h-screen">
    <div
    className="bg-white shadow-lg rounded-3 p-4 w-100"
    style={{ maxWidth: "1000px", marginTop: "110px", marginBottom: "80px" }}
  >
        <h2 className="text-2xl font-semibold text-start mb-5">
          Ticket Out Details
        </h2>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="flex flex-col items-center mb-5">
            <Label className="font-semibold text-gray-700">Camera Feed</Label>
            <div className="w-40 h-40 rounded-full overflow-hidden border-4 border-blue-300 flex justify-center items-center bg-blue-200">
              {selectedImage ? (
                <img src={selectedImage} alt="Captured" className="w-full h-full object-cover" />
              ) : (
                <span className="text-gray-400">This is the placeholder of the camera feed</span>
              )}
            </div>
          </div>
          {/* Image Upload and Webcam Section */}
          <div className="mb-3 flex space-x-3">
            <input
              type="file"
              id="fileUpload"
              accept="image/*"
              onChange={handleFileChange}
              style={{ display: "none" }}
            />
            <Button color="primary" onClick={() => document.getElementById("fileUpload").click()}>
              Switch Camera
            </Button>{" "}
            <Button color="secondary" onClick={openCamera}>
              Capture
            </Button>
          </div>

          {/* Display Selected Image or Webcam */}
          {selectedImage ? (
            <div className="mt-3">
              <img
                src={selectedImage}
                alt="Selected"
                className="rounded-md shadow-md w-52 h-52 object-cover"
              />
              <Button color="danger" onClick={cancelImage} className="mt-2">
                Cancel
              </Button>
            </div>
          ) : (
            showWebcam && (
              <div className="mt-3">
                <Webcam
                  audio={false}
                  ref={webcamRef}
                  screenshotFormat="image/jpeg"
                  width={200}
                  height={200}
                  className="rounded-md shadow-md"
                />
                <div className="mt-2 space-x-3">
                  <Button color="success" onClick={captureImage}>
                    Capture Image
                  </Button>{" "}
                  <Button color="danger" onClick={cancelImage}>
                    Cancel
                  </Button>
                </div>
              </div>
            )
          )}

          <Row>
            <Col lg="8">
              <div className="mb-3">
                <Label>Ticket Out Points</Label>
                <Input
                  type="number"
                  name="amounts"
                  onChange={handleChange}
                  value={formData.amounts}
                  required
                />
              </div>
              <div className="mb-3">
                <Label>Machine Number</Label>
                <Input
                  type="number"
                  name="machinenumber"
                  onChange={handleChange}
                  value={formData.machinenumber}
                  required
                />
              </div>
            </Col>
          </Row>

          <div className="flex justify-end space-x-5 mt-3">
            <Button type="submit" color="primary">
              Save Changes
            </Button>{" "}
            <Button type="reset" color="secondary">
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TicketPoint;
