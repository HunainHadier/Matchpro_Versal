// import React, { useState, useEffect } from "react"
// import {
//   Container,
//   Row,
//   Col,
//   Card,
//   Alert,
//   CardBody,
//   Button,
//   Form,
//   Label,
//   Input,
//   Breadcrumb, Modal, ModalHeader, ModalBody,
// } from "reactstrap"
// import { useAuth } from "store/auth"
// import { useNavigate } from 'react-router-dom';
// import Loader from '../../components/Common/loader';


// const UserProfile = (props) => {
//   const { authorizationToken, clientId, locationId, userId } = useAuth() // ✅ First line
//   const [modal, setModal] = useState(false);
//   const [showSuccessModal, setShowSuccessModal] = useState(false);
//   const navigate = useNavigate();
//     const [loading, setLoading] = useState(true); // ✅

//   const [user, setUser] = useState({
//     name: "",
//     phone: "",
//     photo: "",
//     email: "",
//     id: userId,
//   })

//   const BASE_URL = process.env.REACT_APP_BASE_URL

//   const [password, setPassword] = useState({
//     id: userId,
//     newPassword: "",
//     oldPassword: "",
//     confirmPassword: "",
//     updateByAdmin: false,
//   })

//   const avatar =
//     "https://i.pinimg.com/736x/76/f3/f3/76f3f3007969fd3b6db21c744e1ef289.jpg"

//   useEffect(() => {
//     getUserById(userId)
//   }, [userId])

//   const getUserById = async (id) => {
//     try {
//       const response = await fetch(`${BASE_URL}/GetUserById?userId=${id}`, {
//         method: "GET",
//         headers: {
//           "Content-Type": "application/json",
//           Authorization: authorizationToken,
//           clientId,
//           locationId,
//         },
//       })
//       if (!response.ok) throw new Error("Failed to fetch user")


//       const data = await response.json()
//       setUser(data)
//     } catch (error) {
//       console.error("Error fetching user:", error)
//     }
//   }

//   const updateUser = async () => {

//     try {
//       // Make the API call to update user
//       const response = await fetch(`${BASE_URL}/UpdateUser`, {
//         method: "PUT",
//         headers: {
//           "Content-Type": "application/json",
//           Authorization: authorizationToken,
//         },
//         body: JSON.stringify(user),
//       });

//       if (response.ok) {
//         // If the update is successful, show success modal
//         setShowSuccessModal(true);

//         // Fetch the existing user data from localStorage
//         const localStorageData = JSON.parse(localStorage.getItem('data'));

//         if (localStorageData) {
//           // Update the photo in localStorage data
//           localStorageData.photo = user.photo; // Assuming user.photo has the updated photo URL

//           // Save the updated data back to localStorage
//           localStorage.setItem('data', JSON.stringify(localStorageData));
//         }

//         // Wait for the modal to show and then reload and navigate
//         setTimeout(() => {
//           // Redirect to dashboard
//           // After navigating, reload the page
//           window.location.reload(); // Reload the page after redirecting
//         }, 2000); // 2-second delay to show modal
//       } else {
//         // Show alert if there is an error in updating the user
//         alert("Error updating user");
//       }
//     } catch (error) {
//       console.error("Update error:", error);
//     }
//   };

//   const updateUserPassword = async (e) => {
//     e.preventDefault();
//     if (password.newPassword !== password.confirmPassword) {
//       return alert("New password and confirm password do not match.");
//     }

//     try {
//       const response = await fetch(`${BASE_URL}/UpdateUserPassword`, {
//         method: "PUT",
//         headers: {
//           "Content-Type": "application/json",
//           Authorization: authorizationToken,
//         },
//         body: JSON.stringify(password),
//       });

//       if (!response.ok) throw new Error("Failed to update password");

//       if (response.ok) {
//         setShowSuccessModal(true);

//         // ✅ Clear input fields
//         setPassword({
//           oldPassword: "",
//           newPassword: "",
//           confirmPassword: ""
//         });
//       }
//     } catch (error) {
//       console.error("Error updating password:", error);
//     }
//   };


//   const handleChange = (e) => {
//     const { name, value } = e.target
//     setUser((prev) => ({
//       ...prev,
//       [name]: value,
//     }))
//   }

//   const handlePasswordChange = (e) => {
//     const { name, value } = e.target
//     setPassword((prev) => ({
//       ...prev,
//       [name]: value,
//     }))
//   }

//   const handleDetailSubmit = (e) => {
//     e.preventDefault()
//     updateUser()
//   }

//   const handlePasswordSubmit = (e) => {
//     e.preventDefault()
//     updateUserPassword(e)
//   }

//   document.title = "Profile"

//   return (
//     <React.Fragment>
//         {loading ? (
//               <div className="d-flex justify-content-center align-items-center" style={{ height: "80vh" }}>
//                 <Loader />
//               </div>
//             ) : (
//               <></>
//       <div className="page-content">
//         <Container fluid>
//           <Breadcrumb title="Veltrix" breadcrumbItem="Profile" />

//           <Row>
//             <Col lg="12">
//               {props.error && <Alert color="danger">{props.error}</Alert>}
//               {props.success && <Alert color="success">{props.success}</Alert>}

//               <Card>
//                 <CardBody>
//                   <div className="d-flex">
//                     {/* <div className="mx-3">
//                       <img
//                         src={user?.photo || avatar}
//                         alt="User"
//                         className="avatar-md rounded-circle img-thumbnail"
//                       />
//                     </div> */}

//                     <div className="mx-3">
//                       <input
//                         type="file"
//                         accept="image/*"
//                         style={{ display: "none" }}
//                         id="upload-photo"
//                         onChange={(e) => {
//                           const file = e.target.files[0]
//                           if (file) {
//                             const reader = new FileReader()
//                             reader.onloadend = () => {
//                               setUser((prev) => ({
//                                 ...prev,
//                                 photo: reader.result,
//                               }))
//                             }
//                             reader.readAsDataURL(file)
//                           }
//                         }}
//                       />
//                       <label htmlFor="upload-photo" style={{ cursor: "pointer" }}>
//                         <img
//                           src={user?.photo || avatar}
//                           alt="User"
//                           className="avatar-md rounded-circle img-thumbnail"
//                         />
//                       </label>
//                     </div>

//                     <div className="align-self-center flex-1">
//                       <div className="text-muted">
//                         <p className="mb-1">{user.name || "undefined"}</p>
//                         <p className="mb-0">{user.phone || "undefined"}</p>
//                       </div>
//                     </div>
//                   </div>
//                 </CardBody>
//               </Card>
//             </Col>
//           </Row>

//           <h4 className="card-title mb-4">Change Details</h4>
//           <Card>
//             <CardBody>
//               <Form onSubmit={handleDetailSubmit}>
//                 <Row>
//                   <Col lg="12">
//                     <div className="form-group mb-3">
//                       <Label>User Name</Label>
//                       <Input
//                         name="name"
//                         type="text"
//                         placeholder="Enter Name"
//                         value={user?.name || ""}
//                         onChange={handleChange}
//                       />
//                     </div>
//                   </Col>

//                   <Col lg="12">
//                     <div className="form-group mb-3">
//                       <Label>Email</Label>
//                       <Input
//                         name="email"
//                         type="email"
//                         value={user?.email || ""}
//                         onChange={handleChange}
//                         disabled
//                       />
//                     </div>
//                   </Col>

//                   <Col lg="12">
//                     <div className="form-group mb-3">
//                       <Label>Mobile Number</Label>
//                       <Input
//                         name="phone"
//                         type="number"
//                         placeholder="Enter Mobile Number"
//                         value={user?.phone || ""}
//                         onChange={handleChange}
//                       />
//                     </div>
//                   </Col>
//                 </Row>
//                 <div className="text-end mt-4">
//                   <Button type="submit" color="primary">
//                     Update
//                   </Button>
//                 </div>
//               </Form>
//             </CardBody>
//           </Card>

//           <h4 className="card-title mb-4">Password Change</h4>
//           <Card>
//             <CardBody>

//               <Form onSubmit={handlePasswordSubmit}>
//                 <Row>
//                   <Col lg="12">
//                     <div className="form-group mb-3">
//                       <Label>Old Password</Label>
//                       <Input
//                         name="oldPassword"
//                         type="password"
//                         placeholder="Enter Old Password"
//                         value={password.oldPassword}
//                         onChange={handlePasswordChange}
//                       />
//                     </div>
//                   </Col>

//                   <Col lg="12">
//                     <div className="form-group mb-3">
//                       <Label>New Password</Label>
//                       <Input
//                         name="newPassword"
//                         type="password"
//                         placeholder="Enter New Password"
//                         value={password.newPassword}
//                         onChange={handlePasswordChange}
//                       />
//                     </div>
//                   </Col>

//                   <Col lg="12">
//                     <div className="form-group mb-3">
//                       <Label>Confirm New Password</Label>
//                       <Input
//                         name="confirmPassword"
//                         type="password"
//                         placeholder="Enter Confirm New Password"
//                         value={password.confirmPassword}
//                         onChange={handlePasswordChange}
//                       />
//                     </div>
//                   </Col>
//                 </Row>
//                 <div className="text-end mt-4">
//                   <Button type="submit" color="primary">
//                     Update Password
//                   </Button>
//                 </div>
//               </Form>


//             </CardBody>
//           </Card>
//         </Container>
//            )}

//         {/* Success Confirmation Modal */}
//         <Modal isOpen={showSuccessModal} toggle={() => setShowSuccessModal(false)}>
//           <ModalHeader toggle={() => setShowSuccessModal(false)}>Success</ModalHeader>
//           <ModalBody>
//             updated successfully.
//           </ModalBody>

//         </Modal>
//       </div>
      
//     </React.Fragment>
//   )
// }

// export default UserProfile

import React, { useState, useEffect } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Alert,
  CardBody,
  Button,
  Form,
  Label,
  Input,
  Breadcrumb,
  Modal,
  ModalHeader,
  ModalBody,
} from "reactstrap";
import { useAuth } from "store/auth";
import { useNavigate } from "react-router-dom";
import Loader from "../../components/Common/loader";

const UserProfile = (props) => {
  const { authorizationToken, clientId, locationId, userId } = useAuth();
  const [modal, setModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const BASE_URL = process.env.REACT_APP_BASE_URL;

  const [user, setUser] = useState({
    name: "",
    phone: "",
    photo: "",
    email: "",
    id: userId,
  });

  const [password, setPassword] = useState({
    id: userId,
    newPassword: "",
    oldPassword: "",
    confirmPassword: "",
    updateByAdmin: false,
  });

  const avatar =
    "https://i.pinimg.com/736x/76/f3/f3/76f3f3007969fd3b6db21c744e1ef289.jpg";

  useEffect(() => {
    getUserById(userId);
  }, [userId]);

  const getUserById = async (id) => {
    try {
      const response = await fetch(`${BASE_URL}/GetUserById?userId=${id}`, {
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
      setUser(data);
    } catch (error) {
      console.error("Error fetching user:", error);
    } finally {
      setLoading(false); // ✅ loader band
    }
  };

  const updateUser = async () => {
    try {
      const response = await fetch(`${BASE_URL}/UpdateUser`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: authorizationToken,
        },
        body: JSON.stringify(user),
      });

      if (response.ok) {
        setShowSuccessModal(true);

        const localStorageData = JSON.parse(localStorage.getItem("data"));
        if (localStorageData) {
          localStorageData.photo = user.photo;
          localStorage.setItem("data", JSON.stringify(localStorageData));
        }

        setTimeout(() => {
          window.location.reload();
        }, 2000);
      } else {
        alert("Error updating user");
      }
    } catch (error) {
      console.error("Update error:", error);
    }
  };

  const updateUserPassword = async (e) => {
    e.preventDefault();
    if (password.newPassword !== password.confirmPassword) {
      return alert("New password and confirm password do not match.");
    }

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

      setShowSuccessModal(true);
      setPassword({
        id: userId,
        oldPassword: "",
        newPassword: "",
        confirmPassword: "",
        updateByAdmin: false,
      });
    } catch (error) {
      console.error("Error updating password:", error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setUser((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPassword((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleDetailSubmit = (e) => {
    e.preventDefault();
    updateUser();
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    updateUserPassword(e);
  };

  document.title = "Profile";

  return (
    <React.Fragment>
      {loading ? (
        <div className="d-flex justify-content-center align-items-center" style={{ height: "80vh" }}>
          <Loader />
        </div>
      ) : (
        <div className="page-content">
          <Container fluid>
            <Breadcrumb title="Veltrix" breadcrumbItem="Profile" />

            <Row>
              <Col lg="12">
                {props.error && <Alert color="danger">{props.error}</Alert>}
                {props.success && <Alert color="success">{props.success}</Alert>}

                <Card>
                  <CardBody>
                    <div className="d-flex">
                      <div className="mx-3">
                        <input
                          type="file"
                          accept="image/*"
                          style={{ display: "none" }}
                          id="upload-photo"
                          onChange={(e) => {
                            const file = e.target.files[0];
                            if (file) {
                              const reader = new FileReader();
                              reader.onloadend = () => {
                                setUser((prev) => ({
                                  ...prev,
                                  photo: reader.result,
                                }));
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                        />
                        <label htmlFor="upload-photo" style={{ cursor: "pointer" }}>
                          <img
                            src={user?.photo || avatar}
                            alt="User"
                            className="avatar-md rounded-circle img-thumbnail"
                          />
                        </label>
                      </div>

                      <div className="align-self-center flex-1">
                        <div className="text-muted">
                          <p className="mb-1">{user.name || "undefined"}</p>
                          <p className="mb-0">{user.phone || "undefined"}</p>
                        </div>
                      </div>
                    </div>
                  </CardBody>
                </Card>
              </Col>
            </Row>

            <h4 className="card-title mb-4">Change Details</h4>
            <Card>
              <CardBody>
                <Form onSubmit={handleDetailSubmit}>
                  <Row>
                    <Col lg="12">
                      <div className="form-group mb-3">
                        <Label>User Name</Label>
                        <Input
                          name="name"
                          type="text"
                          placeholder="Enter Name"
                          value={user?.name || ""}
                          onChange={handleChange}
                        />
                      </div>
                    </Col>

                    <Col lg="12">
                      <div className="form-group mb-3">
                        <Label>Email</Label>
                        <Input
                          name="email"
                          type="email"
                          value={user?.email || ""}
                          onChange={handleChange}
                          disabled
                        />
                      </div>
                    </Col>

                    <Col lg="12">
                      <div className="form-group mb-3">
                        <Label>Mobile Number</Label>
                        <Input
                          name="phone"
                          type="number"
                          placeholder="Enter Mobile Number"
                          value={user?.phone || ""}
                          onChange={handleChange}
                        />
                      </div>
                    </Col>
                  </Row>
                  <div className="text-end mt-4">
                    <Button type="submit" color="primary">
                      Update
                    </Button>
                  </div>
                </Form>
              </CardBody>
            </Card>

            <h4 className="card-title mb-4">Password Change</h4>
            <Card>
              <CardBody>
                <Form onSubmit={handlePasswordSubmit}>
                  <Row>
                    <Col lg="12">
                      <div className="form-group mb-3">
                        <Label>Old Password</Label>
                        <Input
                          name="oldPassword"
                          type="password"
                          placeholder="Enter Old Password"
                          value={password.oldPassword}
                          onChange={handlePasswordChange}
                        />
                      </div>
                    </Col>

                    <Col lg="12">
                      <div className="form-group mb-3">
                        <Label>New Password</Label>
                        <Input
                          name="newPassword"
                          type="password"
                          placeholder="Enter New Password"
                          value={password.newPassword}
                          onChange={handlePasswordChange}
                        />
                      </div>
                    </Col>

                    <Col lg="12">
                      <div className="form-group mb-3">
                        <Label>Confirm New Password</Label>
                        <Input
                          name="confirmPassword"
                          type="password"
                          placeholder="Enter Confirm New Password"
                          value={password.confirmPassword}
                          onChange={handlePasswordChange}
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
          </Container>

          <Modal isOpen={showSuccessModal} toggle={() => setShowSuccessModal(false)}>
            <ModalHeader toggle={() => setShowSuccessModal(false)}>Success</ModalHeader>
            <ModalBody>Updated successfully.</ModalBody>
          </Modal>
        </div>
      )}
    </React.Fragment>
  );
};

export default UserProfile;
