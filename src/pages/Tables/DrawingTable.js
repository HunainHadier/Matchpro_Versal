import React, { useState, useEffect } from "react";
import {
  Table,
  Card,
  CardBody,
  Button,
  InputGroup,
  InputGroupText,
  Input,
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
} from "reactstrap";
import { useAuth } from "store/auth";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { Link } from "react-router-dom";
import { Pencil, Trash2 } from "lucide-react";

const DrawingTable = () => {
  const BASE_URL = process.env.REACT_APP_BASE_URL;
  const [allData, setAllData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [search, setSearch] = useState("");
  const itemsPerPage = 20;
  const [currentPage, setCurrentPage] = useState(1);

  const { authorizationToken, clientId, locationId } = useAuth();
  const [startDate, setStartDate] = useState(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today;
  });

  const [endDate, setEndDate] = useState(() => {
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    return today;
  });
  const [modal, setModal] = useState(false);
  const [selectedRaffleId, setSelectedRaffleId] = useState(null);

  const toggleModal = () => setModal(!modal);

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const indexOfLast = currentPage * itemsPerPage;
  const indexOfFirst = indexOfLast - itemsPerPage;
  const currentData = filteredData.slice(indexOfFirst, indexOfLast);

  const getRaffleList = async () => {
    try {
      const response = await fetch(`${BASE_URL}/GetDrawingList`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: authorizationToken,
          clientId: clientId,
          locationId: locationId,
        },
      });

      if (response.ok) {
        const result = await response.json();
        const fetchedData = result.data ?? result;
        setAllData(fetchedData);
        filterData(result, search, startDate, endDate);

      } else {
        console.log("Failed to fetch drawing", response);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  const deleteRaffle = async (raffleId) => {
    try {
      const response = await fetch(`${BASE_URL}/DeletePromotion/${raffleId}`, {
        method: "DELETE",
        headers: {
          Authorization: authorizationToken,
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        setModal(false);
        getRaffleList();
      } else {
        console.log("Failed to delete raffle:", response.statusText);
      }
    } catch (error) {
      console.error("Error deleting raffle:", error);
    }
  };

  const handleDelete = () => {
    if (selectedRaffleId) {
      deleteRaffle(selectedRaffleId);
    }
  };

  useEffect(() => {
    getRaffleList();
  }, []);

  const filterData = () => {
    let result = [...allData];

    if (startDate && endDate) {
      const s = new Date(startDate);
      s.setHours(0, 0, 0, 0);
      const e = new Date(endDate);
      e.setHours(23, 59, 59, 999);
      result = result.filter((item) => {
        const date = new Date(item.createdDate);
        return date >= s && date <= e;
      });
    }

    if (search.trim() !== "") {
      const lowerSearch = search.toLowerCase();
      result = result.filter(
        (item) =>
          item.machine?.toLowerCase().includes(lowerSearch) ||
          item.previn?.toString().includes(lowerSearch) ||
          item.prevout?.toString().includes(lowerSearch)
      );
    }

    setFilteredData(result);
    setCurrentPage(1); // Reset to first page when filters change
  };

  useEffect(() => {
    filterData();
  }, [search, startDate, endDate, allData]);

  return (
    <React.Fragment>
      <div className="d-flex justify-content-center bg-gray-50 min-h-screen">
        <div className="bg-white shadow-lg rounded-3 p-4 w-100" style={{ maxWidth: "1200px", marginTop: "110px", marginBottom: "80px", paddingLeft: "110px", paddingRight: "110px" }}>
          <Card>
            <CardBody>
              <h3 className="mb-3">Drawings List</h3>

              <div className="d-flex justify-content-between align-items-center mb-3">
                <div className="d-flex gap-2 align-items-center">
                  <InputGroup style={{ maxWidth: "200px" }}>
                    <InputGroupText>🔍</InputGroupText>
                    <Input
                      type="text"
                      placeholder="Search"
                      value={search}
                      onChange={e => setSearch(e.target.value)}
                    />
                  </InputGroup>

                  <div style={{ minWidth: "150px" }}>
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
                  </div>

                  <div style={{ minWidth: "150px" }}>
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
                </div>


                <div>
                  <Button color="primary" className="me-2">
                    Pick a Machine
                  </Button>
                  <Link to="/add-drawings-details">
                    <Button color="primary">Add Drawing Winner</Button>
                  </Link>
                </div>
              </div>

              <div className="table-responsive">
                <Table className="table table-bordered table-striped text-center align-middle">
                  <thead className="table-light">
                    <tr>
                      <th>Customer</th>
                      <th>Points</th>
                      <th>Machine Number</th>
                      <th>Photo</th>
                      <th>Comments</th>
                      <th>Added By</th>
                      <th>Created Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredData.length === 0 ? (
                      <tr>
                        <td colSpan="8" className="text-center">No matching records found</td>
                      </tr>
                    ) : (
                      filteredData.map((item, idx) => (
                        <tr key={idx}>
                          <td>{item.customerName}</td>
                          <td>{item.points}</td>
                          <td>{item.machineName}</td>
                          <td>
                            {item.photo ? (
                              <img
                                src={item.photo}
                                alt="Drawing"
                                width="60"
                                height="60"
                                style={{
                                  borderRadius: "50%",
                                  objectFit: "cover",
                                  display: "block",
                                  border: "3px double lightgrey",
                                  padding: "2px",
                                }}
                              />
                            ) : "N/A"}
                          </td>
                          <td>{item.comment}</td>
                          <td>{item.userName}</td>
                          {/* <td>{item.createdDate}</td> */}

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
                            <Link to={`/edit-drawing/${item.id}`}>
                              <Pencil
                                className="text-blue-500 cursor-pointer"
                                size={18}
                                style={{ marginRight: "10px" }}
                              />
                            </Link>
                            <Trash2
                              className="text-danger cursor-pointer"
                              size={18}
                              style={{ cursor: 'pointer' }}
                              onClick={() => {
                                setSelectedRaffleId(item.id);
                                toggleModal();
                              }}
                            />
                          </td>

                        </tr>
                      ))
                    )}
                  </tbody>
                </Table>
              </div>

              <div className="d-flex justify-content-between mt-3">
                <span>Showing {filteredData.length} of {allData.length} entries</span>
                <div className="d-flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    color="primary"
                    onClick={() =>
                      setCurrentPage((prev) => Math.max(prev - 1, 1))
                    }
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
                    onClick={() =>
                      setCurrentPage((prev) =>
                        Math.min(prev + 1, totalPages)
                      )
                    }
                    disabled={currentPage === totalPages}
                  >
                    Next
                  </Button>
                </div>
              </div>
            </CardBody>
          </Card>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal isOpen={modal} toggle={toggleModal}>
        <ModalHeader toggle={toggleModal}>Confirm Deletion</ModalHeader>
        <ModalBody>Are you sure you want to delete this raffle?</ModalBody>
        <ModalFooter>
          <Button color="secondary" onClick={toggleModal}>Cancel</Button>
          <Button color="danger" onClick={handleDelete}>Delete</Button>
        </ModalFooter>
      </Modal>
    </React.Fragment>
  );
};

export default DrawingTable;
