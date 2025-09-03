import React, { useState, useEffect } from "react";
import {
  Card,
  CardBody,
  Table,
  Button,
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Input,
  InputGroup,
  InputGroupText,
} from "reactstrap";
import DatePicker from "react-datepicker";
import { useAuth } from "store/auth";
import "react-datepicker/dist/react-datepicker.css";
import { Link } from "react-router-dom";
import { Pencil, Trash2 } from "lucide-react";
import Loader from "../../components/Common/loader";

const TicketoutTable = () => {
  const { authorizationToken, clientId, locationId } = useAuth();
  const BASE_URL = process.env.REACT_APP_BASE_URL;

  // Set today's date at start of day
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // States
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [search, setSearch] = useState("");
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [modal, setModal] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState("");
  const [loading, setLoading] = useState(true);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 10;

  // Fetch tickets
  const getTicketList = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/GetTicketOut`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: authorizationToken,
          clientId,
          locationId,
        },
      });

      if (response.ok) {
        const result = await response.json();
        setFilteredData(result);
      } else {
        console.error("Error fetching ticket data");
      }
    } catch (error) {
      console.error("Fetch error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getTicketList();
  }, []);

  // Apply filters: date + search
  const applyFilters = () => {
    let filtered = [...filteredData];

    if (startDate && endDate) {
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);

      filtered = filtered.filter((item) => {
        const itemDate = new Date(item.createdDate);
        return itemDate >= start && itemDate <= end;
      });
    }

    if (search.trim() !== "") {
      const lowerSearch = search.toLowerCase();
      filtered = filtered.filter((item) =>
        (item.userName?.toLowerCase().includes(lowerSearch)) ||
        (item.comment?.toLowerCase().includes(lowerSearch)) ||
        (item.startingBalance?.toString().toLowerCase().includes(lowerSearch)) ||
        (item.endingBalance?.toString().toLowerCase().includes(lowerSearch))
      );
    }

    setData(filtered);
    setCurrentPage(1); // Reset page to 1 on filter change
  };

  useEffect(() => {
    applyFilters();
  }, [search, startDate, endDate, filteredData]);

  // Delete Modal toggle
  const toggleModal = (id) => {
    setItemToDelete(id);
    setModal(!modal);
  };

  // Delete ticket
  const deleteTransaction = async (id) => {
    try {
      const response = await fetch(`${BASE_URL}/DeleteTransaction?id=${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: authorizationToken,
        },
      });

      if (response.ok) {
        setModal(false);
        getTicketList();
      } else {
        console.error("Delete failed");
      }
    } catch (error) {
      console.error("Error deleting transaction:", error);
    }
  };

  // Pagination calculations
  const indexOfLastRecord = currentPage * recordsPerPage;
  const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;
  const currentRecords = data.slice(indexOfFirstRecord, indexOfLastRecord);
  const totalPages = Math.ceil(data.length / recordsPerPage);

  return loading ? (
    <div className="d-flex justify-content-center align-items-center" style={{ height: "80vh" }}>
      <Loader />
    </div>
  ) : (
    <div className="d-flex justify-content-center bg-gray-50 min-h-screen">
      <div
        className="bg-white shadow-lg rounded-3 p-4 w-100"
        style={{ maxWidth: "1200px", marginTop: "110px", marginBottom: "80px" }}
      >
        <Card>
          <CardBody>
            <h4 className="mb-3">Ticket Out List</h4>

            {/* Filters */}
            <div className="d-flex justify-content-between gap-2 mb-3">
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

                <DatePicker
                  selected={startDate}
                  onChange={(date) => setStartDate(date)}
                  selectsStart
                  startDate={startDate}
                  endDate={endDate}
                  dateFormat="MM-dd-yyyy"
                  placeholderText="Start Date"
                  className="form-control"
                  isClearable
                />

                <DatePicker
                  selected={endDate}
                  onChange={(date) => setEndDate(date)}
                  selectsEnd
                  startDate={startDate}
                  endDate={endDate}
                  minDate={startDate}
                  dateFormat="MM-dd-yyyy"
                  placeholderText="End Date"
                  className="form-control"
                  isClearable
                />
              </div>
              <Link to="/detailsticket">
                <Button color="primary">Add Ticket Out</Button>
              </Link>
            </div>

            {/* Table */}
            <div className="table-responsive">
              <Table className="table table-bordered table-striped text-center align-middle">
                <thead className="table-light">
                  <tr>
                    <th>Customer</th>
                    <th>Points</th>
                    <th>Machine Number</th>
                    <th>Ticket Out Photo</th>
                    <th>Added By</th>
                    <th>Created Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {currentRecords.length === 0 ? (
                    <tr>
                      <td colSpan="7">No matching records found</td>
                    </tr>
                  ) : (
                    currentRecords.map((item, idx) => (
                      <tr key={idx}>
                        <td>
                          <div className="d-flex align-items-center gap-2">
                            {item.customerPhoto ? (
                              <img
                                src={`${process.env.REACT_APP_BASE_Media_URL}/${item.customerPhoto.replace(/^\/+/, "")}`}
                                alt="Customer"
                                style={{
                                  width: "40px",
                                  height: "40px",
                                  borderRadius: "50%",
                                  cursor: "pointer",
                                  objectFit: "cover",
                                }}
                                onClick={() => {
                                  setSelectedImage(`${process.env.REACT_APP_BASE_Media_URL}/${item.customerPhoto.replace(/^\/+/, "")}`);
                                  setImageModalOpen(true);
                                }}
                              />
                            ) : (
                              <div
                                style={{
                                  width: "50px",
                                  height: "50px",
                                  borderRadius: "50%",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  border: "3px double lightgrey",
                                  padding: "2px",
                                  fontSize: "10px",
                                }}
                              >
                                No Image
                              </div>
                            )}
                            <div className="d-flex flex-column">
                              <div>
                                {item.customerFirstName} {item.customerLastName}
                              </div>
                              <div>{item.customerPhone || "No Phone"}</div>
                            </div>
                          </div>
                        </td>

                        <td>{item.points}</td>
                        <td>{item.machineName}</td>

                        <td>
                          {item.photo ? (
                            <img
                              src={`${process.env.REACT_APP_BASE_Media_URL}/${item.photo.replace(/^\/+/, "")}`}
                              alt="Ticket Out"
                              style={{
                                width: "60px",
                                height: "60px",
                                borderRadius: "50%",
                                objectFit: "cover",
                                border: "3px double lightgrey",
                                padding: "5px",
                                cursor: "pointer",
                              }}
                              onClick={() => {
                                setSelectedImage(`${process.env.REACT_APP_BASE_Media_URL}/${item.photo.replace(/^\/+/, "")}`);
                                setImageModalOpen(true);
                              }}
                            />
                          ) : (
                            "N/A"
                          )}
                        </td>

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
                          <Link to={`/updateticket/${item.id}`}>
                            <Pencil
                              className="text-primary cursor-pointer"
                              size={18}
                              style={{ marginRight: "10px" }}
                            />
                          </Link>
                          <Trash2
                            className="text-danger cursor-pointer"
                            size={18}
                            onClick={() => toggleModal(item.id)}
                          />
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </Table>
            </div>

            {/* Pagination */}
            <div className="d-flex justify-content-between align-items-center mt-3 flex-wrap">
              <span className="mb-2 mb-md-0">
                Showing {Math.min(currentPage * recordsPerPage, data.length)} of {data.length} entries
              </span>

              {/* Right align pagination buttons */}
              <div className="d-flex flex-wrap gap-2 justify-content-end">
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

        {/* Delete Confirmation Modal */}
        <Modal isOpen={modal} toggle={() => setModal(!modal)}>
          <ModalHeader toggle={() => setModal(!modal)}>Confirm Delete</ModalHeader>
          <ModalBody>Are you sure you want to delete this ticket?</ModalBody>
          <ModalFooter>
            <Button color="secondary" onClick={() => setModal(false)}>
              Cancel
            </Button>{" "}
            <Button color="danger" onClick={() => deleteTransaction(itemToDelete)}>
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
            Image Preview
          </ModalHeader>
          <ModalBody>
            <img
              src={selectedImage}
              alt="Selected"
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
    </div>
  );
};

export default TicketoutTable;
