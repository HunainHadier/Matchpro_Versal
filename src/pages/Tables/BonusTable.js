import React, { useState, useEffect } from "react";
import {
  Card,
  CardBody,
  Table,
  Button,
  Input,
  InputGroup,
  InputGroupText,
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

const BonusTable = () => {
  const [search, setSearch] = useState("");
  const [data, setData] = useState([]);
  const [allData, setAllData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [modal, setModal] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;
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

  const BASE_URL = process.env.REACT_APP_BASE_URL;
  const { authorizationToken, clientId, locationId } = useAuth();

  const getBonuseList = async () => {
    try {
      const response = await fetch(`${BASE_URL}/GetBonuseList`, {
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
        setData(result);
        setAllData(result);
        filterData(result, search, startDate, endDate);
      } else {
        console.log("Error", response);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  useEffect(() => {
    getBonuseList();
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

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const startIdx = (currentPage - 1) * itemsPerPage;
  const paginatedData = filteredData.slice(startIdx, startIdx + itemsPerPage);

  const toggle = () => setModal(!modal);

  const handleDeleteClick = (id) => {
    setSelectedId(id);
    toggle();
  };

  const cancelDelete = () => {
    setSelectedId(null);
    toggle();
  };

  const confirmDelete = async () => {
    try {
      const response = await fetch(`${BASE_URL}/DeletePromotion/${selectedId}`, {
        method: "DELETE",
        headers: {
          Authorization: authorizationToken,
          clientId,
          locationId,
        },
      });

      if (response.ok) {
        toggle();
        getBonuseList();
      } else {
        console.log("Failed to delete bonus");
      }
    } catch (error) {
      console.error("Error deleting bonus:", error);
    }
  };

  return (
    <div className="d-flex justify-content-center bg-gray-50 min-h-screen">
      <div className="bg-white shadow-lg rounded-3 p-4 w-100" style={{ maxWidth: "1200px", marginTop: "110px", marginBottom: "80px", paddingLeft: "110px", paddingRight: "110px" }}>
        <Card>
          <CardBody>
            <h3 className="mb-3">Bonus List</h3>
            <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
              <div className="d-flex gap-2 align-items-center">
                <InputGroup style={{ maxWidth: "200px" }}>
                  <InputGroupText>🔍</InputGroupText>
                  <Input type="text" placeholder="Search" value={search} onChange={(e) => setSearch(e.target.value)} />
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
                {/* <DatePicker selected={startDate} onChange={(date) => setStartDate(date)} selectsStart startDate={startDate} endDate={endDate} dateFormat="MM-dd-yyyy" placeholderText="Start Date" className="form-control" isClearable /> */}
                {/* <DatePicker selected={endDate} onChange={(date) => setEndDate(date)} selectsEnd startDate={startDate} endDate={endDate} minDate={startDate} dateFormat="MM-dd-yyyy" placeholderText="End Date" className="form-control" isClearable /> */}
              </div>
              <Link to="/addbonusdetails">
                <Button color="primary">Add New Bonus</Button>
              </Link>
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
                  {paginatedData.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="text-center">
                        No matching records found
                      </td>
                    </tr>
                  ) : (
                    paginatedData.map((item, idx) => (
                      <tr key={idx}>
                        <td>{item.customerName || "Unknown"}</td>
                        <td>{item.points || 0}</td>
                        <td>{item.machineName || "-"}</td>
                        <td>
                          {item.photo ? (
                            <img
                              src={item.photo}
                              alt="Bonus"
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
                        <td>{item.comment || "-"}</td>
                        <td>{item.userName || "-"}</td>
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
                          <Link to={`/updatebounse/${item.id}`}>
                            <Pencil
                              className="text-blue-500 cursor-pointer"
                              size={18}
                              style={{ marginRight: "10px" }}
                            />
                          </Link>
                          <Trash2
                            className="text-danger cursor-pointer"
                            size={18}
                            onClick={() => handleDeleteClick(item.id)}
                          />
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </Table>
            </div>

            <div className="d-flex justify-content-between mt-3 align-items-center flex-wrap gap-2">
              <span>
                Showing  {Math.min(startIdx + itemsPerPage, filteredData.length)} of {filteredData.length} entries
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
          Are you sure you want to delete this bonus? This action cannot be undone.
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
    </div>
  );
};

export default BonusTable;
