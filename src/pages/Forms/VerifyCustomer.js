import React, { useRef, useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Webcam from "react-webcam";
import { useAuth } from "store/auth";
import { Button, Label, Input } from "reactstrap";
import { toast } from "react-toastify";
import Select from "react-select";

const VerifyCustomer = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { firstname, lastname, phoneNumber, isActive, id } = location.state || {};

  const BASE_URL = process.env.REACT_APP_BASE_URL;
  const webcamRef = useRef(null);
  const { authorizationToken, clientId, locationId, userId } = useAuth();

  const [selectedImage, setSelectedImage] = useState(null);
  const [showWebcam, setShowWebcam] = useState(false);
  const [matchPoints, setMatchPoints] = useState(0);
  const [customerList, setCustomerList] = useState([]);
  const [startingMatchPoints, setStartingMatchPoints] = useState([]);
  const [photoFile, setPhotoFile] = useState(null); // 🆕

  const [formData, setFormData] = useState({
    id: id,
    trasactiontypeid: "1",
    points: "",
    machineId: "",
    comment: "",
  });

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
        const data = await response.json();
        const filteredData = data.filter(item => item.isActive);
        const formatted = filteredData.map(item => ({
          value: item.id,
          label: `Machine #${item.name} (${item.machineType})`,
        }));
        setCustomerList(formatted);
      } catch (error) {
        console.error('Machine List Error:', error);
      }
    };
    getMachineList();
  }, [BASE_URL, authorizationToken, clientId, locationId]);

  useEffect(() => {
    const GetAllSettings = async () => {
      try {
        const res = await fetch(`${BASE_URL}/Setting/GetAllSettings`, {
          headers: {
            'Content-Type': 'application/json',
            Authorization: authorizationToken,
            clientId,
            locationId,
          },
        });
        const data = await res.json();
        const allPoints = data.flatMap(item => item.startingMatchPoints || []);
        setStartingMatchPoints(allPoints);
      } catch (error) {
        console.error('Settings Fetch Error:', error);
      }
    };
    GetAllSettings();
  }, [BASE_URL, authorizationToken, clientId, locationId]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPhotoFile(file);
      setSelectedImage(URL.createObjectURL(file));
    }
    setShowWebcam(false);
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

  const textareachange = (e) => {
    setFormData(prev => ({ ...prev, comment: e.target.value }));
  };

  const openCamera = () => {
    setSelectedImage(null);
    setShowWebcam(true);
  };

  const cancelImage = () => {
    setSelectedImage(null);
    setPhotoFile(null);
    setShowWebcam(false);
  };

  const SaveTransaction = async (formData) => {
    try {
      const res = await fetch(`${BASE_URL}/SaveTrasaction`, {
        method: "POST",
        headers: {
          Authorization: authorizationToken,
          clientId,
          locationId,
          userId,
        },
        body: formData,
      });
      const result = await res.json();
      if (res.ok) {
        toast.success("Transaction saved!");
        navigate("/match");
      } else {
        toast.error(result?.message || "Save failed");
      }
    } catch (err) {
      toast.error("Error saving transaction");
      console.log(err);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const form = new FormData();
    form.append("customerId", formData.id);
    form.append("trasactiontypeid", "1");
    form.append("points", matchPoints.toString());
    form.append("machineId", formData.machineId);
    form.append("comment", formData.comment || "");
    if (photoFile) form.append("PhotoFile", photoFile);

    SaveTransaction(form);
  };

  const handleMachineChange = (selectedOption) => {
    setFormData(prev => ({ ...prev, machineId: selectedOption?.value || "" }));
  };

  return (
    <div className="d-flex justify-content-center bg-gray-50 min-h-screen">
      <div className="bg-white shadow-lg rounded-3 p-4 w-100" style={{ maxWidth: "1000px", marginTop: "110px", marginBottom: "80px" }}>
        <h2 className="text-2xl font-bold text-gray-800 mb-3">Verify Customer Details</h2>
        <div className="mb-5">
          <p><strong>Name:</strong> {firstname} {lastname}</p>
          <p><strong>Phone Number:</strong> {phoneNumber}</p>
          <p>
            <strong>Status:</strong>{" "}
            <span style={{ color: "black", backgroundColor: isActive ? "lightgreen" : "red" }}>
              {isActive ? "Active" : "Inactive"}
            </span>
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">

          <div className="flex flex-col items-center mb-5">
            <div className="w-40 h-40 rounded-full overflow-hidden border-4 border-blue-400 flex justify-center items-center bg-blue-100">
              {selectedImage ? (
                <img src={selectedImage} alt="Captured" className="avatar-md rounded-circle img-thumbnail" />
              ) : (
                <span className="text-gray-400 text-sm text-center px-2">Camera feed placeholder</span>
              )}
            </div>

            <div className="mt-4 flex gap-3">
              <Input type="file" id="fileUpload" accept="image/*" onChange={handleFileChange} style={{ display: "none" }} />
              <Button color="primary" onClick={() => document.getElementById("fileUpload").click()} style={{ marginRight: "15px" }}>Upload</Button>
              <Button color="secondary" onClick={openCamera}>Capture</Button>
            </div>

            {showWebcam && !selectedImage && (
              <div className="mt-4">
                <Webcam ref={webcamRef} audio={false} screenshotFormat="image/jpeg" width={200} height={200} className="avatar-md rounded-circle img-thumbnail" />
                <div className="flex gap-3 mt-3">
                  <Button color="success" onClick={captureImage}>Capture Image</Button>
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

          <div className="mb-4">
            <Label>Enter Match Points</Label>
            <div className="flex gap-2 flex-wrap mb-3">
              {startingMatchPoints.sort((a, b) => a - b).map((point) => (
                <button
                  key={point}
                  type="button"
                  onClick={() => setMatchPoints(point)}
                  className="border px-4 py-2 rounded-md"
                  style={{
                    backgroundColor: matchPoints === point ? "#0059A0" : "#ffffff", // selected = dark blue, unselected = white
                    color: matchPoints === point ? "white" : "black",               // selected = white text, unselected = black text
                    borderColor: matchPoints === point ? "#000000" : "#e5e7eb"      // selected = black border, unselected = light gray border
                  }}

                >
                  {point}
                </button>
              ))}
            </div>

            <Input
              type="number"
              value={matchPoints}
              onChange={(e) => setMatchPoints(parseInt(e.target.value))}
              className="border px-3 py-2 rounded-md w-96"
              placeholder="Enter Match Points"
            />
          </div>


          <div className="mb-4">
            <Label>Select Machine</Label>
            <Select
              value={customerList.find(opt => opt.value === formData.machineId) || null}
              onChange={handleMachineChange}
              options={customerList}
              placeholder="Select Machine"
              menuPortalTarget={document.body}
              styles={{ menuPortal: base => ({ ...base, zIndex: 9999 }) }}
            />
          </div>

          <div className="mb-4">
            <Label>Comments</Label>
            <Input
              type="textarea"
              placeholder="Enter comments"
              rows="3"
              maxLength="225"
              onChange={textareachange}
              value={formData.comment}
            />
          </div>

          <div className="flex justify-end mt-4">
            <Button color="secondary" onClick={() => window.history.back()} style={{ marginRight: "15px" }}>
              Cancel
            </Button>
            <Button color="primary" type="submit">
              Confirm Check In
            </Button>
          </div>


        </form>
      </div>
    </div>
  );
};

export default VerifyCustomer;
