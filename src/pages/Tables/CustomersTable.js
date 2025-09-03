import React, { useState, useEffect } from "react";
import {
  Card,
  CardBody,
  Table,
  Button,
  Input,
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  InputGroup,
  InputGroupText,
} from "reactstrap";
import { useAuth } from "store/auth";
import { Link } from "react-router-dom";
import { Pencil, Trash2 } from "lucide-react";
import Loader from "../../components/Common/loader";

const CustomersTable = () => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [customer, setCustomer] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [modal, setModal] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState("");

  const BASE_URL = process.env.REACT_APP_BASE_URL;
  const { authorizationToken, clientId, locationId } = useAuth();

  const toggle = () => setModal(!modal);

  const getCustomerList = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/GetCustomerList`, {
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
        setCustomer(data);
        setFilteredData(data);
      } else {
        console.error("Error fetching customers:", response);
      }
    } catch (error) {
      console.error("Fetch error:", error);
    } finally {
      setLoading(false);
    }
  };

  const confirmDelete = async () => {
    try {
      const response = await fetch(
        `${BASE_URL}/DeleteCustomer?customerId=${selectedCustomerId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: authorizationToken,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.ok) {
        const updated = customer.filter((c) => c.id !== selectedCustomerId);
        setCustomer(updated);
        setFilteredData(updated);
        toggle();
      } else {
        console.error("Failed to delete customer:", response.statusText);
      }
    } catch (error) {
      console.error("Error deleting customer:", error);
    }
  };

  const openDeleteModal = (id) => {
    setSelectedCustomerId(id);
    toggle();
  };

  const applyFilters = () => {
    let filtered = [...customer];

    if (search.trim() !== "") {
      const lowerSearch = search.toLowerCase();
      filtered = filtered.filter((item) =>
        (item.userName?.toLowerCase().includes(lowerSearch)) ||
        (item.comment?.toLowerCase().includes(lowerSearch)) ||
        (item.firstName?.toLowerCase().includes(lowerSearch)) ||
        (item.lastName?.toLowerCase().includes(lowerSearch)) ||
        (item.phone?.toLowerCase().includes(lowerSearch))
      );
    }

    if (statusFilter === "active") {
      filtered = filtered.filter((item) => item.isActive);
    } else if (statusFilter === "inactive") {
      filtered = filtered.filter((item) => !item.isActive);
    }

    setFilteredData(filtered);
    setCurrentPage(1);
  };

  const paginate = (data) => {
    const start = (currentPage - 1) * itemsPerPage;
    return data.slice(start, start + itemsPerPage);
  };

  useEffect(() => {
    getCustomerList();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [search, statusFilter, customer]);

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const paginatedData = paginate(filteredData);

  return loading ? (
    <div className="d-flex justify-content-center align-items-center" style={{ height: "80vh" }}>
      <Loader />
    </div>
  ) : (
    <div className="d-flex justify-content-center bg-gray-50 min-h-screen">
      <div className="bg-white shadow-lg rounded-3 p-4 w-100"  style={{ maxWidth: "1200px", marginTop: "110px", marginBottom: "80px" }}>
        <Card>
          <CardBody>
            <h3 className="mb-3">Customers List</h3>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div className="d-flex gap-2 align-items-center">
                <InputGroup style={{ maxWidth: "200px" }}>
                  <InputGroupText>🔍</InputGroupText>
                  <Input
                    type="text"
                    placeholder="Search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </InputGroup>
                <div style={{ minWidth: "150px" }}>
                  <Input
                    type="select"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value="all">All</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </Input>
                </div>
              </div>
              <Link to="/addcustomer">
                <Button color="primary">Add New Customer</Button>
              </Link>
            </div>

            <div className="table-responsive">
              <Table className="table table-bordered table-striped text-center align-middle">
                <thead className="table-light">
                  <tr>
                    <th>Photo</th>
                    <th>Customer</th>
                    <th>Phone</th>
                    <th>Address</th>
                    <th>Comments</th>
                    <th>Status</th>
                    <th>Added By</th>
                    <th>Created Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedData.length === 0 ? (
                    <tr>
                      <td colSpan="9" className="text-center">
                        No matching records found
                      </td>
                    </tr>
                  ) : (
                    paginatedData.map((item, idx) => (
                      <tr key={idx}>
                        <td>
                          {item.photo ? (
                            <img
                              src={`${process.env.REACT_APP_BASE_Media_URL}${item.photo?.startsWith("/") ? item.photo.slice(1) : item.photo}`}
                              alt="Customer"
                              width="60"
                              height="60"
                              referrerPolicy="no-referrer"
                              style={{
                                borderRadius: "50%",
                                objectFit: "cover",
                                display: "block",
                                border: "3px double lightgrey",
                                padding: "2px",
                                cursor: "pointer",
                              }}
                              onClick={() => {
                                setSelectedImage(`${process.env.REACT_APP_BASE_Media_URL}${item.photo?.startsWith("/") ? item.photo.slice(1) : item.photo}`);
                                setImageModalOpen(true);
                              }}
                            />
                          ) : (
                            <div
                              style={{
                                width: "60px",
                                height: "60px",
                                borderRadius: "50%",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                border: "3px double lightgrey",
                                padding: "2px",
                                fontSize: "12px",
                                color: "#666",
                              }}
                            >
                              No Image
                            </div>
                          )}
                        </td>

                        <td>{item.firstName + " " + item.lastName}</td>
                        <td>{item.phone}</td>
                        <td>{item.address}</td>
                        <td>{item.comment}</td>
                        <td>{item.isActive ? "active" : "inactive"}</td>
                        <td>{item.userName}</td>

                        <td>
                          {new Date(item.createdDate)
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
                          <Link to={`/updatecustomers/${item.id}`}>
                            <Pencil className="text-blue-500 cursor-pointer" size={18} style={{ marginRight: "10px" }} />
                          </Link>
                          <Trash2
                            className="text-danger"
                            size={18}
                            style={{ cursor: "pointer" }}
                            onClick={() => openDeleteModal(item.id)}
                          />
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </Table>
            </div>

            <div className="d-flex justify-content-between align-items-center mt-3 flex-wrap">
              <span className="mb-2 mb-md-0">
                Showing {Math.min(currentPage * itemsPerPage, filteredData.length)} of {filteredData.length} entries
              </span>

              <div className="d-flex flex-wrap gap-2">
                <Button
                  size="sm"
                  color="primary"
                  onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                >
                  Prev
                </Button>
                <span className="align-self-center">
                  Page {currentPage} of {totalPages}
                </span>
                <Button
                  size="sm"
                  color="primary"
                  onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                >
                  Next
                </Button>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal isOpen={modal} toggle={toggle}>
        <ModalHeader toggle={toggle}>Confirm Deletion</ModalHeader>
        <ModalBody>
          Are you sure you want to delete this customer? This action cannot be undone.
        </ModalBody>
        <ModalFooter>
          <Button color="secondary" onClick={toggle}>
            Cancel
          </Button>
          <Button color="danger" onClick={confirmDelete}>
            Delete
          </Button>
        </ModalFooter>
      </Modal>

      {/* Image Preview Modal */}
      <Modal
        isOpen={imageModalOpen}
        toggle={() => setImageModalOpen(!imageModalOpen)}
        centered
        style={{ maxWidth: "500px", width: "90%" }}
      >
        <ModalHeader toggle={() => setImageModalOpen(false)}>
          Customer Image Preview
        </ModalHeader>
        <ModalBody>
          <img
            src={selectedImage}
            alt="Customer"
            style={{
              width: "100%",
              height: "auto",
              borderRadius: "8px",
              objectFit: "contain",
            }}
          />
        </ModalBody>
        <ModalFooter>
          <Button color="secondary" onClick={() => setImageModalOpen(false)}>
            Close
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  );
};

export default CustomersTable;