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
  InputGroupText
} from "reactstrap";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "store/auth";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { Pencil, Trash2 } from "lucide-react";
import Loader from '../../components/Common/loader';

const ShiftTable = () => {
  const [search, setSearch] = useState("");
  const [data, setData] = useState([]);
  const [startDate, setStartDate] = useState(new Date()); // default today
  const [endDate, setEndDate] = useState(new Date());     // default today
  const [allData, setAllData] = useState([]);
  const [modal, setModal] = useState(false);
  const [selectedShiftId, setSelectedShiftId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;
  
  const BASE_URL = process.env.REACT_APP_BASE_URL;
  const { authorizationToken, clientId, locationId } = useAuth();
  const navigate = useNavigate();

  const toggle = () => setModal(!modal);

  const getAllShifts = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/GetAllShifts/`, {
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
        setAllData(result);
        setData(result);
      } else {
        console.error("Error fetching data:", response.status, response.statusText);
      }
    } catch (error) {
      console.error("Error fetching shift list:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getAllShifts();
  }, []);

  const deleteShift = async (shiftId) => {
    try {
      const response = await fetch(`${BASE_URL}/DeleteShift?shiftid=${shiftId}`, {
        method: "DELETE",
        headers: {
          Authorization: authorizationToken,
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        getAllShifts();
        toggle();
      } else {
        const error = await response.json();
        console.error("Failed to delete shift:", error);
      }
    } catch (error) {
      console.error("Error deleting shift:", error);
    }
  };

  const confirmDelete = () => {
    if (selectedShiftId) deleteShift(selectedShiftId);
  };

  const applyFilters = () => {
    let filtered = [...allData];

    // Date filter
    if (startDate && endDate) {
      filtered = filtered.filter((item) => {
        const itemDate = new Date(item.createdDate);
        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0);
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        return itemDate >= start && itemDate <= end;
      });
    } else {
      // Agar date filter clear ho jaye, to aaj ki date show karo
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      filtered = filtered.filter(item => {
        const itemDate = new Date(item.createdDate);
        return itemDate >= today && itemDate < tomorrow;
      });
    }

    // Search filter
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
    setCurrentPage(1); // Reset to first page after filtering
  };

  useEffect(() => {
    applyFilters();
  }, [search, startDate, endDate, allData]);

  // Pagination variables
  const totalPages = Math.ceil(data.length / itemsPerPage);
  const indexOfLast = currentPage * itemsPerPage;
  const indexOfFirst = indexOfLast - itemsPerPage;
  const currentData = data.slice(indexOfFirst, indexOfLast);

  return (
    <>
      {loading ? (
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
                <h4 className="mb-3">Shifts List</h4>
                <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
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
                </div>

                <div className="table-responsive">
                  <Table className="table table-bordered table-striped text-center align-middle">
                    <thead className="table-light">
                      <tr>
                        <th>Starting Time</th>
                        <th>Starting Balance</th>
                        <th>End Time</th>
                        <th>Ending Balance</th>
                        <th>Comments</th>
                        <th>Added By</th>
                        <th>Created Date</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentData.length === 0 ? (
                        <tr>
                          <td colSpan="9" className="text-center">No matching records found</td>
                        </tr>
                      ) : (
                        currentData.map((item, idx) => (
                          <tr key={idx}>
                            <td>{item.startingTime}</td>
                            <td>{item.startingBalance}</td>
                            <td>{item.time}</td>
                            <td>{item.endingBalance}</td>
                            <td>{item.comment}</td>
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
                              <Link to={`/updateshift/${item.shiftId}`}>
                                <Pencil
                                  className="text-blue-500 cursor-pointer"
                                  size={18}
                                  style={{ marginRight: "10px" }}
                                />
                              </Link>
                              <Trash2
                                className="text-danger cursor-pointer"
                                size={18}
                                onClick={() => {
                                  setSelectedShiftId(item.shiftId);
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

                <div className="d-flex justify-content-between align-items-center mt-3 flex-wrap">
                  <span className="mb-2 mb-md-0">
                    Showing {Math.min(currentPage * itemsPerPage, data.length)} of {data.length} entries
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

          {/* Confirmation Modal */}
          <Modal isOpen={modal} toggle={toggle}>
            <ModalHeader toggle={toggle}>Confirm Deletion</ModalHeader>
            <ModalBody>
              Are you sure you want to delete this shift? This action cannot be undone.
            </ModalBody>
            <ModalFooter>
              <Button color="secondary" onClick={toggle}>Cancel</Button>
              <Button color="danger" onClick={confirmDelete}>Delete</Button>
            </ModalFooter>
          </Modal>
        </div>
      )}
    </>
  );
};

export default ShiftTable;
