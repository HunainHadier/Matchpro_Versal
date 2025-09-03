
import React, { useEffect, useState } from "react";
import Select from "react-select";
import Switch from "react-switch";
import { useAuth } from "store/auth";
import { useParams, useNavigate } from "react-router-dom";
import {
  Row,
  Col,
  Card,
  CardBody,
  Button,
  Form,
  Label,
  Input,
  Modal,
  ModalHeader,
  ModalBody,
} from "reactstrap";

const BASE_URL = process.env.REACT_APP_BASE_URL;

const UpdateUser = () => {
  const { id } = useParams();
  const { authorizationToken, clientId, locationId } = useAuth();
  const navigate = useNavigate();
  const [user, setUser] = useState({ name: "", phone: "", isActive: false, roleId: "" });
  const [password, setPassword] = useState({ oldPassword: "", newPassword: "", updateByAdmin: true, id });
  const [roles, setRoles] = useState([]);
  const [modal, setModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [errors, setErrors] = useState({});


  useEffect(() => {
    getUserById(id);
    getRoles();
  }, [id]);

  const getRoles = async () => {
    try {
      const response = await fetch(`${BASE_URL}/GetUserRoles/`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: authorizationToken,
        },
      });

      if (!response.ok) throw new Error("Failed to fetch roles");

      const data = await response.json();
      setRoles(data); // Store fetched roles in state
    } catch (error) {
      console.error("Error fetching roles:", error);
    }
  };

  const getUserById = async (userId) => {
    try {
      const response = await fetch(`${BASE_URL}/GetUserById?userId=${userId}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: authorizationToken,
          clientId,
          locationId,
        },
      });
      if (!response.ok) throw new Error("Failed to fetch user");
      const data = await response.json();
      setUser({
        ...data,
        roleId: data.role ? data.role.id : "", // Setting roleId if role exists
      });
    } catch (error) {
      console.error("Error fetching user:", error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "phone") {
      // Remove non-digit characters
      const numericValue = value.replace(/\D/g, "");

      // Limit to 10 digits
      if (numericValue.length <= 9) {
        setUser((prev) => ({ ...prev, [name]: numericValue }));
        setErrors((prev) => ({
          ...prev,
          [name]: numericValue.length === 10 ? "" : "Phone number must be exactly 10 digits.",
        }));
      }
    } else {
      // For other fields
      setUser((prev) => ({ ...prev, [name]: value }));
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };


  const handlePasswordChange = (e) => {
    setPassword((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleRoleChange = (e) => {
    const selectedRoleId = e.target.value;
    setUser((prevUser) => ({
      ...prevUser,
      roleId: selectedRoleId,  // Correctly update roleId
    }));
  };

  const handleSwitchChange = () => {
    setUser((prev) => ({ ...prev, isActive: !prev.isActive }));
  };
  const updateUserByAdmin = async () => {
    const trimmedPhone = user.phone?.trim() || "";
    const newErrors = {};

    // Validate phone - must be exactly 10 digits and all numeric
    if (!/^\d{10}$/.test(trimmedPhone)) {
      newErrors.phone = "Phone number must be exactly 10 digits.";
      setErrors(newErrors);
      return;
    }

    try {
      const payload = {
        id,
        name: user.name,
        phone: trimmedPhone,
        photo: "",
        role: user.roleId,
        isActive: user.isActive,
      };

      const response = await fetch(`${BASE_URL}/UpdateUserByAdmin`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: authorizationToken,
        },
        body: JSON.stringify(payload),
      });

      console.log("update user", response);
      if (!response.ok) throw new Error("Failed to update user");

      setShowSuccessModal(true);
      setTimeout(() => {
        navigate("/userlist");
      }, 2000);
    } catch (error) {
      console.error("Error updating user:", error);
    }
  };



  const updateUserPassword = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`${BASE_URL}/UpdateUserPassword`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: authorizationToken,
        },
        body: JSON.stringify(password),
      });

      if (!response.ok) throw new Error("Failed to update password");
      alert("Password updated successfully!");
    } catch (error) {
      console.error("Error updating password:", error);
    }
  };

  const handleCancel = () => {
    navigate(-1);
  };


  return (
    <div className="d-flex justify-content-center bg-gray-50 min-h-screen">
      <div
        className="bg-white shadow-lg rounded-3 p-4 w-100"
        style={{ maxWidth: "1000px", marginTop: "110px", marginBottom: "80px" }}
      >
        <h2 className="text-2xl font-semibold text-start mb-3">Update User</h2>
        <Card>
          <CardBody>
            <Form className="space-y-6">
              <Row>
                <Col lg="12">
                  <div className="mb-4">
                    <Label>User Name</Label>
                    <Input
                      name="name"
                      type="text"
                      onChange={handleChange}
                      value={user.name || ""}
                    />
                  </div>
                </Col>
                <Col lg="12">
                  <div className="mb-4">
                    <Label>Email</Label>
                    <Input
                      name="email"
                      type="email"
                      disabled
                      value={user.email || ""}
                    />
                  </div>
                </Col>
                <Col lg="12">
                  <div className="mb-4">
                    <Label>Phone</Label>
                    <Input
                      name="phone"
                      type="text"
                      onChange={handleChange}
                      value={user.phone || ""}
                      className={errors.phone ? "is-invalid" : ""}
                    />
                    {errors.phone && <div className="text-danger">{errors.phone}</div>}
                  </div>


                </Col>
                <Col lg="6">
                  <div className="mb-4">
                    <Label>Roles</Label>
                    <Input
                      type="select"
                      name="roleId"
                      onChange={handleRoleChange}
                      value={user.roleId || ""}
                      required
                    >
                      <option value="">Select roles</option>
                      {roles.map((role) => (
                        <option key={role.id} value={role.id}>
                          {role.name || `Role ${role.id}`}
                        </option>
                      ))}
                    </Input>
                  </div>
                </Col>
                <Col lg="12">
                  <div className="mb-4 d-flex align-items-center">
                    <h5 className="font-size-14 mb-0 me-3">IsActive</h5>
                    <Switch
                      onChange={handleSwitchChange}
                      checked={user.isActive}
                      onColor="#0059a0"
                    />
                  </div>
                </Col>

                {/* ✅ Fixed Buttons Area */}
                <Col lg="12">
                  <div className="d-flex align-items-center justify-content-start mt-3 gap-3 flex-wrap">
                    <Button
                      type="button"
                      color="primary"
                      onClick={updateUserByAdmin}
                    >
                      Update Details
                    </Button>
                    <Button
                      type="button"
                      color="secondary"
                      onClick={handleCancel}
                    >
                      Cancel
                    </Button>
                  </div>
                </Col>
              </Row>
            </Form>
          </CardBody>
        </Card>

        <h2 className="text-2xl font-semibold text-start mb-3 mt-5">
          Update User Password
        </h2>
        <Card>
          <CardBody>
            <Form onSubmit={updateUserPassword}>
              <Row>
                <Col lg="12">
                  <div className="mb-4">
                    <Label className="form-label">Old Password</Label>
                    <Input
                      name="oldPassword"
                      className="form-control"
                      placeholder="Enter Old Password"
                      type="password"
                      onChange={handlePasswordChange}
                      value={password?.oldPassword}
                    />
                  </div>
                  <div className="mb-4">
                    <Label className="form-label">New Password</Label>
                    <Input
                      name="newPassword"
                      className="form-control"
                      placeholder="Enter New Password"
                      type="password"
                      onChange={handlePasswordChange}
                      value={password?.newPassword}
                    />
                  </div>
                </Col>
              </Row>
              <div className="text-end mt-4">
                <Button type="submit" color="primary">
                  Update Password
                </Button>
              </div>
            </Form>
          </CardBody>
        </Card>
      </div>

      {/* ✅ Success Confirmation Modal */}
      <Modal isOpen={showSuccessModal} toggle={() => setShowSuccessModal(false)}>
        <ModalHeader toggle={() => setShowSuccessModal(false)}>
          Success
        </ModalHeader>
        <ModalBody>User has been updated successfully.</ModalBody>
      </Modal>
    </div>
  );

};

export default UpdateUser;
