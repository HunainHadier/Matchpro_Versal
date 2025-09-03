import React, { useEffect, useState, useRef } from "react"
import {
  Row, Col, Input, Label, Button,
  Modal, ModalHeader, ModalBody,
} from "reactstrap"
import Select from "react-select"
import Switch from "react-switch"
import { useAuth } from "store/auth"
import Webcam from "react-webcam";
import { toast } from 'react-toastify';
import { useNavigate } from "react-router-dom"

const AddUser = () => {
  const BASE_URL = process.env.REACT_APP_BASE_URL;
  const { authorizationToken, clientId, locationId, userId } = useAuth();
  const navigate = useNavigate();
  const webcamRef = useRef(null);

  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [roles, setRoles] = useState([]);
  const [showWebcam, setShowWebcam] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [modalTitle, setModalTitle] = useState("");
  const [modalMessage, setModalMessage] = useState("");



  const [user, setUser] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    roleId: "",
    photo: "",
    isActive: true,
    otp: "",
  });

  const [errors, setErrors] = useState({});

  // 🔹 Validate all fields on submit
  const validate = () => {
    const newErrors = {};
    if (!user.name.trim()) newErrors.name = "Name is required";
    if (!user.email.trim()) newErrors.email = "Email is required";
    if (!user.phone.trim()) newErrors.phone = "Phone number is required";
    else if (user.phone.length !== 10) newErrors.phone = "Phone number must be 10 digits";
    if (!user.password) newErrors.password = "Password is required";
    if (!user.confirmPassword) newErrors.confirmPassword = "Please confirm your password";
    if (user.password && user.confirmPassword && user.password !== user.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }
    if (!user.roleId) newErrors.roleId = "Please select a role";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // 🔹 Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "phone") {
      const numericValue = value.replace(/\D/g, "");
      if (numericValue.length <= 10) {
        setUser(prev => ({ ...prev, phone: numericValue }));
      }
      // remove error while typing
      setErrors(prev => ({ ...prev, phone: "" }));
    } else {
      setUser(prev => ({ ...prev, [name]: value }));
      setErrors(prev => ({ ...prev, [name]: "" }));
    }
  };

  // 🔹 Validate phone on blur
  const handleBlur = (e) => {
    const { name, value } = e.target;
    if (name === "phone" && value.length !== 10) {
      setErrors(prev => ({ ...prev, phone: "Phone number must be exactly 10 digits" }));
    }
  };

  const handleRoleChange = role => {
    setUser(prev => ({ ...prev, roleId: role.id }));
    setErrors(prev => ({ ...prev, roleId: "" }));
  };

  const handleSwitchChange = () => {
    setUser(prev => ({ ...prev, isActive: !prev.isActive }));
  };

  const handleCancel = () => {
    setUser({
      name: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
      roleId: "",
      photo: "",
      isActive: true,
    });
    navigate(-1);
    setSelectedImage(null);
    setShowWebcam(false);
    setErrors({});
  };

  const getRoles = async () => {
    try {
      const response = await fetch(`${BASE_URL}/GetUserRoles/`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: authorizationToken,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setRoles(data);
      }
    } catch (error) {
      console.log("Error fetching roles:", error);
    }
  };

  //   e.preventDefault();
  //   if (!validate()) return;

  //   const { confirmPassword, ...userData } = user;

  //   try {
  //     const response = await fetch(`${BASE_URL}/SaveUser/`, {
  //       method: "POST",
  //       headers: {
  //         "Content-Type": "application/json",
  //         Authorization: authorizationToken,
  //         clientId,
  //         locationId,
  //         userId,
  //       },
  //       body: JSON.stringify(userData),
  //     });

  //     const data = await response.json();
  //     if (response.ok) {
  //       setShowSuccessModal(true);
  //       setTimeout(() => {
  //         navigate("/user-list");
  //       }, 2000);
  //     } else {
  //       toast.error(data.message || "Failed to add user");
  //     }
  //   } catch (error) {
  //     console.error("Error saving user:", error);
  //   }
  // };
  const checkPassword = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const { confirmPassword, ...userData } = user;

    try {
      const response = await fetch(`${BASE_URL}/SaveUser/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: authorizationToken,
          clientId,
          locationId,
          userId,
        },
        body: JSON.stringify(userData),
      });

      const data = await response.json();

      if (response.ok) {
        // ✅ Success modal
        setModalTitle("Success");
        setModalMessage("User has been added successfully.");
        setShowModal(true);

        // Navigate after 1 second
        setTimeout(() => {
          navigate("/userlist");
        }, 1000);
      } else {
        // ✅ Error modal
        setModalTitle("Error");
        setModalMessage(data?.errorMessage || data?.message || "Failed to add user.");
        setShowModal(true);
      }
    } catch (error) {
      console.error("Error saving user:", error);
      setModalTitle("Error");
      setModalMessage("Something went wrong while saving user.");
      setShowModal(true);
    }
  };




  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64Image = reader.result;
        setSelectedImage(base64Image);
        setUser(prev => ({ ...prev, photo: base64Image }));
      };
      reader.readAsDataURL(file);
      setShowWebcam(false);
    }
  };

  const captureImage = () => {
    const imageSrc = webcamRef.current.getScreenshot();
    setSelectedImage(imageSrc);
    setUser(prev => ({ ...prev, photo: imageSrc }));
    setShowWebcam(false);
  };

  const openCamera = () => {
    setSelectedImage(null);
    setShowWebcam(true);
  };

  const cancelImage = () => {
    setSelectedImage(null);
    setShowWebcam(false);
    setUser(prev => ({ ...prev, photo: "" }));
  };

  useEffect(() => {
    getRoles();
  }, []);

  return (
    <div className="d-flex justify-content-center bg-gray-50 min-h-screen">
      <div className="bg-white shadow-lg rounded-3 p-4 w-100" style={{ maxWidth: "1000px", marginTop: "110px", marginBottom: "80px" }}>
        <h2 className="text-2xl font-semibold text-start mb-3">Add New User</h2>

        <form onSubmit={checkPassword} className="space-y-6">
          {/* Image Section */}
          <div className="flex flex-col items-center mb-5">
            <div className="w-40 h-40 rounded-full overflow-hidden border-4 border-blue-400 flex justify-center items-center bg-blue-100">
              {selectedImage ? (
                <img src={selectedImage} alt="Captured" className="avatar-md rounded-circle img-thumbnail" />
              ) : (
                <span className="text-gray-400 text-sm text-center px-2">Camera feed placeholder</span>
              )}
            </div>
            {/* 
            <div className="mt-4 flex gap-3">
              <Input type="file" id="fileUpload" accept="image/*" onChange={handleFileChange} style={{ display: "none" }} />
              <Button color="primary" onClick={() => document.getElementById("fileUpload").click()}> Upload </Button>{" "}
              <Button color="secondary" onClick={openCamera}> Capture </Button>
            </div> */}

            <div className="mt-4 flex">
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
                className="me-2" // same spacing as Shift buttons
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
                  <Button color="success" onClick={captureImage}> Capture Image </Button>{" "}
                  <Button color="danger" onClick={cancelImage}> Cancel </Button>
                </div>
              </div>
            )}

            {selectedImage && (
              <div className="mt-4">
                <Button color="danger" onClick={cancelImage}> Remove Image </Button>
              </div>
            )}
          </div>

          <Row>
            {/* Left column */}
            <Col lg="6">
              <div className="mb-4">
                <Label>Full Name</Label>
                <Input
                  type="text"
                  name="name"
                  value={user.name}
                  onChange={handleChange}
                  className={errors.name ? "is-invalid" : ""}

                  tabIndex={1}
                />
                {errors.name && <div className="text-danger mt-1">{errors.name}</div>}
              </div>

              <div className="mb-4">
                <Label>Password</Label>
                <Input
                  type="password"
                  name="password"
                  value={user.password}
                  onChange={handleChange}
                  className={errors.password ? "is-invalid" : ""}

                  tabIndex={3}
                />
                {errors.password && <div className="text-danger mt-1">{errors.password}</div>}
              </div>

              <div className="mb-4">
                <Label>Phone</Label>
                <Input
                  type="tel"
                  name="phone"
                  value={user.phone}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={errors.phone ? "is-invalid" : ""}

                  tabIndex={5}
                />
                {errors.phone && <div className="text-danger mt-1">{errors.phone}</div>}
              </div>
            </Col>

            {/* Right column */}
            <Col lg="6">
              <div className="mb-4">
                <Label>Email</Label>
                <Input
                  type="email"
                  name="email"
                  value={user.email}
                  onChange={handleChange}
                  className={errors.email ? "is-invalid" : ""}

                  tabIndex={2}
                />
                {errors.email && <div className="text-danger mt-1">{errors.email}</div>}
              </div>

              <div className="mb-4">
                <Label>Confirm Password</Label>
                <Input
                  type="password"
                  name="confirmPassword"
                  value={user.confirmPassword}
                  onChange={handleChange}
                  className={errors.confirmPassword ? "is-invalid" : ""}

                  tabIndex={4}
                />
                {errors.confirmPassword && <div className="text-danger mt-1">{errors.confirmPassword}</div>}
              </div>

              <div className="mb-4">
                <Label>Role</Label>
                <Select
                  value={roles.find(role => role.id === user.roleId) || null}
                  onChange={handleRoleChange}
                  options={roles}
                  getOptionLabel={role => role.name}
                  getOptionValue={role => role.id}
                  classNamePrefix="select"
                  tabIndex={6}
                  className={errors.roleId ? "border border-danger rounded" : ""}
                />
                {errors.roleId && <div className="text-danger mt-1">{errors.roleId}</div>}
              </div>
            </Col>

            <Col lg="6" className="mb-3 flex items-center">
              <h5 className="font-size-14 mb-3 me-2">Is Active</h5>
              <Switch onChange={handleSwitchChange} checked={user.isActive} onColor="#0059a0" />
            </Col>
          </Row>

          <div className="d-flex justify-content-start pt-3">
            <Button type="submit" color="primary" className="me-2">
              Save User
            </Button>
            <Button type="button" color="secondary" onClick={handleCancel}>
              Cancel
            </Button>
          </div>

        </form>
      </div>

      <Modal isOpen={showSuccessModal} toggle={() => setShowSuccessModal(false)}>
        <ModalHeader toggle={() => setShowSuccessModal(false)}>Success</ModalHeader>
        <ModalBody>
          User has been added successfully.
        </ModalBody>
      </Modal>

      <Modal isOpen={showModal} toggle={() => setShowModal(false)}>
        <ModalHeader toggle={() => setShowModal(false)}>
          {modalTitle}
        </ModalHeader>
        <ModalBody>
          {modalMessage}
        </ModalBody>
      </Modal>

    </div>
  );
};

export default AddUser;
