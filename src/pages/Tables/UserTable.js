import React, { useEffect, useState } from "react";
import {
  Table,
  Row,
  Col,
  Card,
  CardBody,
  Button,
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  InputGroupText,
  InputGroup,
  Input,
} from "reactstrap";
import Breadcrumbs from "../../components/Common/Breadcrumb";
import { useAuth } from "store/auth";
import { Link } from "react-router-dom";
import { Pencil, Trash2 } from "lucide-react";
import Loader from "../../components/Common/loader";

const UserTable = () => {
  const BASE_URL = process.env.REACT_APP_BASE_URL;
  const [users, setUsers] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const { authorizationToken, clientId, locationId } = useAuth();
  const [modal, setModal] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 10;
  const totalPages = Math.ceil(filteredData.length / recordsPerPage);
  const indexOfLastRecord = currentPage * recordsPerPage;
  const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;
  const currentRecords = filteredData.slice(indexOfFirstRecord, indexOfLastRecord);

  const toggle = () => setModal(!modal);

  const getUserList = async () => {
    if (!authorizationToken || !clientId || !locationId) {
      console.warn("Missing authorizationToken, clientId or locationId");
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${BASE_URL}/GetUserList`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: authorizationToken,
          clientId,
          locationId,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setUsers(data);
        setFilteredData(data);
      } else {
        const errorText = await response.text();
        console.error("Fetch error:", response.status, response.statusText, errorText);
      }
    } catch (error) {
      console.error("Fetch exception:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (userId) => {
    setSelectedUserId(userId);
    toggle();
  };

  const cancelDelete = () => {
    setSelectedUserId(null);
    toggle();
  };

  const confirmDelete = async () => {
    try {
      const response = await fetch(`${BASE_URL}/DeleteUser?userId=${selectedUserId}`, {
        method: "DELETE",
        headers: {
          Authorization: authorizationToken,
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        console.log("User deleted successfully!");
        toggle();
        getUserList();
      } else {
        console.log("Failed to delete user:", response.status, response.statusText);
      }

      const text = await response.text();
      if (text) {
        const result = JSON.parse(text);
        console.log("Delete API Response:", result);
      }
    } catch (error) {
      console.log("Error deleting user:", error);
    }
  };

  const handleSearch = (e) => {
    const value = e.target.value;
    setSearch(value);
    setCurrentPage(1); // Reset to first page when searching

    const filtered = users.filter((user) => {
      const searchTerm = value.toLowerCase();
      return (
        user.name?.toLowerCase().includes(searchTerm) ||
        user.email?.toLowerCase().includes(searchTerm) ||
        user.role?.toLowerCase().includes(searchTerm) ||
        user.createdDate?.toLowerCase().includes(searchTerm) ||
        user.userName?.toLowerCase().includes(searchTerm)
      );
    });

    setFilteredData(filtered);
  };

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  useEffect(() => {
    getUserList();
  }, [locationId, clientId]);

  return (
    <React.Fragment>
      {loading ? (
        <div className="d-flex justify-content-center align-items-center" style={{ height: "80vh" }}>
          <Loader />
        </div>
      ) : (
        <>
          <div className="d-flex justify-content-center bg-gray-50 min-h-screen">
            <div
              className="bg-white shadow-lg rounded-3 p-4 w-100"
              style={{ maxWidth: "1200px", marginTop: "110px", marginBottom: "80px" }}
            >
              <Row>
                <Col xl={12}>
                  <Card>
                    <CardBody>
                      <h3 className="mb-3">User List</h3>
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <InputGroup style={{ maxWidth: "300px" }}>
                          <InputGroupText>🔍</InputGroupText>
                          <Input
                            type="text"
                            placeholder="Search by name, email, role..."
                            value={search}
                            onChange={handleSearch}
                          />
                        </InputGroup>
                        <Link to="/adduser">
                          <Button color="primary">Add New User</Button>
                        </Link>
                      </div>

                      <div className="table-responsive">
                        <Table className="table table-bordered table-striped text-center align-middle">
                          <thead className="table-light">
                            <tr>
                              <th>#</th>
                              <th>Name</th>
                              <th>Email</th>
                              <th>Role</th>
                              <th>Status</th>
                              <th>Added By</th>
                              <th>Created Date</th>
                              <th>Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {currentRecords.length === 0 ? (
                              <tr>
                                <td colSpan="8" className="text-center">
                                  No matching records found
                                </td>
                              </tr>
                            ) : (
                              currentRecords.map((user, idx) => (
                                <tr key={user.id || idx}>
                                  <th scope="row">{indexOfFirstRecord + idx + 1}</th>
                                  <td>{user.name}</td>
                                  <td>{user.email}</td>
                                  <td>{user.role}</td>
                                  <td>{user.isActive ? "Active" : "InActive"}</td>
                                  <td>{user.addedBy}</td>
                                  {/* <td>{user.createdDate ?? "N/A"}</td> */}

                                  <td>
                                    {new Date(user.createdDate)
                                      .toLocaleString("en-US", {
                                        month: "numeric",
                                        day: "numeric",
                                        year: "numeric",
                                        hour: "numeric",
                                        minute: "numeric",
                                        hour12: true,
                                      })
                                      .replace(/\//g, "-")
                                      .replace(",", "")}
                                  </td>
                                  <td>
                                    <Link to={`/updateuserdetails/${user.id}`}>
                                      <Pencil
                                        className="text-blue-500 cursor-pointer"
                                        size={18}
                                        style={{ marginRight: "10px" }}
                                      />
                                    </Link>
                                    <Trash2
                                      className="text-danger"
                                      size={18}
                                      onClick={() => handleDeleteClick(user.id)}
                                      style={{ cursor: "pointer" }}
                                    />
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </Table>
                      </div>

                      {/* Pagination Controls */}
                      {totalPages > 1 && (
                        <div className="d-flex justify-content-between mt-3 flex-wrap align-items-center">
                          <span>
                            Showing {indexOfFirstRecord + 1} to{" "}
                            {Math.min(indexOfLastRecord, filteredData.length)} of {filteredData.length} entries
                          </span>
                          <div className="d-flex gap-2 flex-wrap">

                            <Button
                              size="sm"
                              color="light"
                              disabled={currentPage === 1}
                              onClick={() => handlePageChange(currentPage - 1)}
                            >
                              Prev
                            </Button>

                            {[...Array(totalPages)].map((_, i) => (
                              <Button
                                key={i}
                                size="sm"
                                color={currentPage === i + 1 ? "primary" : "light"}
                                onClick={() => handlePageChange(i + 1)}
                              >
                                {i + 1}
                              </Button>
                            ))}

                            <Button
                              size="sm"
                              color="light"
                              disabled={currentPage === totalPages}
                              onClick={() => handlePageChange(currentPage + 1)}
                            >
                              Next
                            </Button>

                          </div>
                        </div>
                      )}
                    </CardBody>
                  </Card>
                </Col>
              </Row>
            </div>
          </div>

          {/* Delete Confirmation Modal */}
          <Modal isOpen={modal} toggle={toggle}>
            <ModalHeader toggle={toggle}>Confirm Deletion</ModalHeader>
            <ModalBody>
              Are you sure you want to delete this user? This action cannot be undone.
            </ModalBody>
            <ModalFooter>
              <Button color="secondary" onClick={cancelDelete}>
                Cancel
              </Button>
              <Button color="danger" onClick={confirmDelete}>
                Delete
              </Button>
            </ModalFooter>
          </Modal>
        </>
      )}
    </React.Fragment>
  );
};

export default UserTable;
