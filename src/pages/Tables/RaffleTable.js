import React, { useEffect, useState } from "react";
import {
  Table,
  Row,
  Col,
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
import { Link } from "react-router-dom";
import { useAuth } from "store/auth";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { Pencil, Trash2 } from "lucide-react";


const RaffleTable = () => {
  const BASE_URL = process.env.REACT_APP_BASE_URL;
  const [allData, setAllData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [search, setSearch] = useState("");
  const [startDate, setStartDate] = useState(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today;
  });

  // Default endDate = end of today
  const [endDate, setEndDate] = useState(() => {
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    return today;
  });

  const { authorizationToken, clientId, locationId } = useAuth();
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20; // ✅ Set to 10 records per page
  const [modal, setModal] = useState(false);
  const [selectedRaffleId, setSelectedRaffleId] = useState(null);
  // ✅ Pagination logic
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const startIdx = (currentPage - 1) * itemsPerPage;
  const currentData = filteredData.slice(startIdx, startIdx + itemsPerPage);
  const toggle = () => setModal(!modal);

  const getRaffleList = async () => {
    try {
      const response = await fetch(`${BASE_URL}/GetRaffleList`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: authorizationToken,
          clientId: clientId,
          locationId: locationId,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setAllData(data);

        const today = new Date().setHours(0, 0, 0, 0);
        const todayFiltered = data.filter(
          (item) =>
            new Date(item.createdDate).setHours(0, 0, 0, 0) === today
        );
        setFilteredData(todayFiltered);
      } else {
        console.log("Failed to fetch raffles", response);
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

  const confirmDelete = () => {
    if (selectedRaffleId) {
      deleteRaffle(selectedRaffleId);
    }
  };

  const cancelDelete = () => {
    setModal(false);
    setSelectedRaffleId(null);
  };

  useEffect(() => {
    getRaffleList();
  }, []);

  useEffect(() => {
    if (!startDate || !endDate) {
      const today = new Date().setHours(0, 0, 0, 0);
      const todayFiltered = allData.filter(
        (item) => new Date(item.createdDate).setHours(0, 0, 0, 0) === today
      );
      setFilteredData(todayFiltered);
      return;
    }

    const start = new Date(startDate).setHours(0, 0, 0, 0);
    const end = new Date(endDate).setHours(23, 59, 59, 999);

    const dateFiltered = allData.filter((item) => {
      const itemDate = new Date(item.createdDate).getTime();
      return itemDate >= start && itemDate <= end;
    });

    setFilteredData(dateFiltered);
  }, [startDate, endDate, allData]);

  const filteredSearchData = filteredData.filter((item) => {
    const term = search.toLowerCase();
    return (
      item.customerName?.toLowerCase().includes(term) ||
      item.points?.toString().includes(term) ||
      item.machineTypeName?.toLowerCase().includes(term) ||
      item.comment?.toLowerCase().includes(term) ||
      item.addedBy?.toLowerCase().includes(term) ||
      item.createdDate?.toLowerCase().includes(term)
    );
  });

  return (
    <React.Fragment>
      <div className="d-flex justify-content-center bg-gray-50 min-h-screen">
        <div
          className="bg-white shadow-lg rounded-3 p-4 w-100"
          style={{ maxWidth: "1200px", marginTop: "110px", marginBottom: "80px", paddingLeft: "110px", paddingRight: "110px" }}
        >
          <Row>
            <Col xl={12}>
              <Card>
                <CardBody>
                  <h3 className="mb-3">Raffles List</h3>
                  <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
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
                        placeholderText="Start Date"
                        className="form-control"
                        dateFormat="MM-dd-yyyy"
                        isClearable

                      />

                      <DatePicker
                        selected={endDate}
                        onChange={(date) => setEndDate(date)}
                        selectsEnd
                        startDate={startDate}
                        endDate={endDate}
                        minDate={startDate}
                        placeholderText="End Date"
                        className="form-control"
                        dateFormat="MM-dd-yyyy"
                        isClearable

                      />
                    </div>

                    <Link to="/addraffledetails">
                      <Button color="primary">Add New Raffle</Button>
                    </Link>
                  </div>

                  <div className="table-responsive">
                    <Table className="table table-bordered table-striped text-center align-middle">
                      <thead className="table-light">
                        <tr>
                          <th>Customer</th>
                          <th>Points</th>
                          <th>Machine</th>
                          <th>Comments</th>
                          <th>Photo</th>
                          <th>Added By</th>
                          <th>Created Date</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredSearchData.length === 0 ? (
                          <tr>
                            <td colSpan="8" className="text-center">
                              No matching records found
                            </td>
                          </tr>
                        ) : (
                          filteredSearchData.map((item, idx) => (
                            <tr key={item.id ?? idx}>
                              <td>{item.customerName}</td>
                              <td>{item.points}</td>
                              <td>{item.machineName}</td>
                              <td>{item.comment}</td>
                              <td>
                                {item.photo ? (
                                  <img
                                    src={item.photo}
                                    alt="Raffles"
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
                                ) : (
                                  "N/A"
                                )}
                              </td>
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
                                <Link to={`/editraffle/${item.id}`}>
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
                                    toggle();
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
                    <span>
                      Showing  {filteredData.length} of {filteredData.length} entries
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
            </Col>
          </Row>
        </div>
      </div>

      <Modal isOpen={modal} toggle={toggle}>
        <ModalHeader toggle={toggle}>Confirm Deletion</ModalHeader>
        <ModalBody>
          Are you sure you want to delete this raffle? This action cannot be undone.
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
    </React.Fragment>
  );
};

export default RaffleTable;
