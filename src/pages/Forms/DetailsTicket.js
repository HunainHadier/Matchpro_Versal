import React, { useState, useRef, useEffect } from "react";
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
import Webcam from "react-webcam";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "store/auth";

const DetailsTicket = () => {
  const [formData, setFormData] = useState({
    amounts: "",
    machineId: "",
    textarea: "",
    customerId: null,
  });

  const [photoFile, setPhotoFile] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [showWebcam, setShowWebcam] = useState(false);
  const [search, setSearch] = useState("");
  const [customerList, setCustomerList] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [showLostModal, setShowLostModal] = useState(false);
  const [machineList, setMachineList] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const webcamRef = useRef(null);
  const wrapperRef = useRef(null);
  const [textcount, setTextCount] = useState(0);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const { authorizationToken, clientId, locationId, userId } = useAuth();
  const BASE_URL = process.env.REACT_APP_BASE_URL;
  const navigate = useNavigate();
  const max_len = 200;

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
        setMachineList(data);
      } catch (error) {
        console.error('Machine list error:', error);
      }
    };

    getMachineList();
  }, [BASE_URL, authorizationToken, clientId, locationId]);

  useEffect(() => {
    const getCustomerList = async () => {
      try {
        const response = await fetch(`${BASE_URL}/GetMatchPoint`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: authorizationToken,
            clientId,
            locationId,
          },
        });

        let data = await response.json();
        data = data.filter(customer => Number(customer.points) !== 0);

        const uniqueMap = new Map();
        data.forEach(customer => {
          const key = `${customer.customerFirstName}-${customer.customerLastName}-${customer.customerPhone}`;
          const existing = uniqueMap.get(key);
          const newDate = new Date(customer.createdDate);
          const existingDate = existing ? new Date(existing.createdDate) : null;

          if (!existing || newDate > existingDate) {
            uniqueMap.set(key, {
              ...customer,
              customerPhoto: customer.customerPhoto || "default_photo.jpg",
            });
          }
        });

        setCustomerList(Array.from(uniqueMap.values()));
      } catch (error) {
        console.error("Customer list error:", error);
      }
    };

    getCustomerList();
  }, [BASE_URL, authorizationToken, clientId, locationId]);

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
    const blob = await (await fetch(imageSrc)).blob();
    const file = new File([blob], "captured.jpg", { type: "image/jpeg" });
    setPhotoFile(file);
    setSelectedImage(imageSrc);
    setShowWebcam(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.amounts || !formData.machineId || !formData.customerId) {
      alert("Please fill all fields and select a customer.");
      return;
    }

    const fd = new FormData();
    fd.append("trasactiontypeid", "2");
    fd.append("points", formData.amounts);
    fd.append("machineId", formData.machineId);
    fd.append("comment", formData.textarea || "");
    fd.append("customerId", formData.customerId);
    if (photoFile) fd.append("PhotoFile", photoFile);

    try {
      const res = await fetch(`${BASE_URL}/SaveTrasaction`, {
        method: "POST",
        headers: {
          Authorization: authorizationToken,
          clientId,
          locationId,
          userId,
        },
        body: fd,
      });

      const data = await res.json();

      if (res.ok) {
        toast.success("Transaction saved successfully");
        setShowSuccessModal(true);
        setTimeout(() => {
          navigate("/ticketout");
        }, 2000);
      } else {
        if (data?.errorCode === "CUSTOMER_ALREADY_LOST") {
          setShowLostModal(true);
        } else {
          toast.error(data?.message || "Something went wrong");
        }
      }
    } catch (err) {
      toast.error("Error while saving transaction");
      console.log(err);
    }
  };

  const selectCustomer = (customer) => {
    setSelectedCustomer(customer);
    setFormData((prev) => ({
      ...prev,
      customerId: customer.customerId,
      machineId: customer.machineId,
    }));
    setSearch(`${customer.customerFirstName} ${customer.customerLastName}`);
    setShowDropdown(false);
  };

  const filteredCustomers = customerList.filter(
    (c) =>
      c.customerFirstName.toLowerCase().includes(search.toLowerCase()) ||
      c.customerLastName.toLowerCase().includes(search.toLowerCase()) ||
      c.customerPhone.includes(search)
  );

  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const textareachange = (e) => {
    const val = e.target.value;
    setFormData((prev) => ({ ...prev, textarea: val }));
    setTextCount(val.length);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const selectMachine = (e) => {
    setFormData((prev) => ({ ...prev, machineId: e.target.value }));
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

  const handleCancel = () => {

    navigate(-1);


  };
  return (
    <div className="d-flex justify-content-center bg-gray-50 min-h-screen">
      <div className="bg-white shadow-lg rounded-3 p-4 w-100" style={{ maxWidth: "1000px", marginTop: "110px", marginBottom: "80px" }}>
        <h2 className="text-2xl font-semibold text-start mb-3">Ticket Details Form</h2>
        <form onSubmit={handleSubmit}>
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

          <Row>
            <Col lg="12">
              <div ref={wrapperRef} className="mb-4 relative">
                <Label>Select Customers</Label>
                <Input
                  type="text"
                  placeholder="Enter customer name or phone"
                  value={search}
                  onClick={() => {
                    setShowDropdown(true);
                    setSearch("");
                  }}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setShowDropdown(true);
                  }}
                />
                {showDropdown && (
                  <div className="absolute mt-1 left-0 right-0 border bg-white z-10 shadow-lg max-h-60 overflow-y-auto">
                    {filteredCustomers.length > 0 ? (
                      filteredCustomers.map((customer) => (
                        <div
                          key={customer.customerId}
                          onClick={() => selectCustomer(customer)}
                          className="px-4 py-2 hover:bg-blue-50 cursor-pointer border-b last:border-0"
                        >
                          {customer.customerFirstName} {customer.customerLastName} ({customer.customerPhone})
                        </div>
                      ))
                    ) : (
                      <div className="px-4 py-2 text-gray-500 text-sm">No customers found.</div>
                    )}
                  </div>
                )}
              </div>
            </Col>

            <Col lg="12">
              <div className="mb-4">
                <Label>Select Machine</Label>
                <Input type="select" name="machineId" onChange={selectMachine} value={formData.machineId} disabled={!formData.customerId}>
                  <option value="">Select Machine</option>
                  {machineList.map((machine) => (
                    <option key={machine.id} value={machine.id}>
                      {machine.name}
                    </option>
                  ))}
                </Input>
              </div>
            </Col>
          </Row>

          <div className="mb-4">
            <Label>Points</Label>
            <Input type="number" placeholder="Enter Amount" name="amounts" value={formData.amounts} onChange={handleChange} required />
          </div>

          <div className="mb-4">
            <Label>Comment</Label>
            <Input type="textarea" placeholder="Enter comment" value={formData.textarea} onChange={textareachange} maxLength={max_len} />
            <div className="text-right text-sm">{textcount}/{max_len}</div>
          </div>
          
          <div className="d-flex">
            <Button color="primary" type="submit" className="w-full me-2">
              Submit
            </Button>
            <Button type="button" color="secondary" onClick={handleCancel}>
              Cancel
            </Button>
          </div>

        </form>
      </div>

      <Modal isOpen={showSuccessModal} toggle={() => setShowSuccessModal(false)}>
        <ModalHeader toggle={() => setShowSuccessModal(false)}>Success</ModalHeader>
        <ModalBody>Ticket Out successfully.</ModalBody>
      </Modal>
    </div>
  );
};

export default DetailsTicket;
