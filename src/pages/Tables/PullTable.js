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
import { Link } from "react-router-dom";
import { useAuth } from "store/auth";
import DatePicker from "react-datepicker";
import { Pencil, Trash2 } from "lucide-react";
import "react-datepicker/dist/react-datepicker.css";
import Loader from "../../components/Common/loader";

const PullTable = () => {

  const [search, setSearch] = useState("");
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [modal, setModal] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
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

  const [allData, setAllData] = useState([]);
  const [loading, setLoading] = useState(true);
  const { authorizationToken, clientId, locationId } = useAuth();
  const BASE_URL = process.env.REACT_APP_BASE_URL;

  // ✅ Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20; // ✅ Set to 10 records per page

  const toggleModal = () => setModal(!modal);

  const getPullList = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/GetPullList`, {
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
        setData(data);
        applyFilters(data, search, startDate, endDate);
      } else {
        console.log("Error fetching pull list:", response);
      }
    } catch (error) {
      console.log("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      const response = await fetch(`${BASE_URL}/DeleteDiposit?dipositId=${deleteId}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: authorizationToken,
          clientId: clientId,
          locationId: locationId,
        },
      });

      if (response.ok) {
        const updated = filteredData.filter((item) => item.id !== deleteId);
        setFilteredData(updated);
        setData(data.filter((item) => item.id !== deleteId));
        toggleModal();
      } else {
        console.error("Failed to delete:", response);
      }
    } catch (error) {
      console.error("Error during deletion:", error);
    }
  };

  useEffect(() => {
    getPullList();
  }, []);

  const applyFilters = (sourceData = allData, searchTerm = search, start = startDate, end = endDate) => {
    let filtered = [...sourceData];

    const startValid = start instanceof Date && !isNaN(start);
    const endValid = end instanceof Date && !isNaN(end);

    if (startValid && endValid) {
      const startTime = new Date(start);
      startTime.setHours(0, 0, 0, 0);
      const endTime = new Date(end);
      endTime.setHours(23, 59, 59, 999);

      filtered = filtered.filter((item) => {
        const itemDate = new Date(item.createdDate);
        return itemDate >= startTime && itemDate <= endTime;
      });
    }

    if (searchTerm.trim() !== "") {
      const lowerSearch = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (item) =>
          item.userName?.toLowerCase().includes(lowerSearch) ||
          item.comment?.toLowerCase().includes(lowerSearch) ||
          item.amount?.toString().includes(lowerSearch)
      );
    }

    setFilteredData(filtered);
    setCurrentPage(1); // Reset to first page
  };

  useEffect(() => {
    applyFilters();
  }, [search, startDate, endDate]);

  // ✅ Pagination logic
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const startIdx = (currentPage - 1) * itemsPerPage;
  const currentData = filteredData.slice(startIdx, startIdx + itemsPerPage);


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
            <h3 className="mb-3">Pulls List</h3>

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
                  dateFormat="MM-dd-yyyy"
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
                  className="form-control"
                  isClearable
                />
              </div>

              <Link to="/addpulls">
                <Button color="primary">Add New Pull</Button>
              </Link>
            </div>

            <div className="table-responsive">
              <Table className="table table-bordered table-striped text-center align-middle">
                <thead className="table-light">
                  <tr>
                    <th>Amount</th>
                    <th>Comments</th>
                    <th>Added By</th>
                    <th>Created Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {currentData?.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="text-center">
                        No matching records found
                      </td>
                    </tr>
                  ) : (
                    currentData.map((item, idx) => (
                      <tr key={idx}>
                        <td>{item.amount}</td>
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
                          <Link to={`/updatepull/${item.id}`}>
                            <Pencil
                              className="text-primary cursor-pointer"
                              size={18}
                              style={{ marginRight: "10px" }}
                            />
                          </Link>
                          <Trash2
                            className="text-danger cursor-pointer"
                            size={18}
                            style={{ cursor: "pointer" }}
                            onClick={() => {
                              setDeleteId(item.id);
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
      <Modal isOpen={modal} toggle={toggleModal}>
        <ModalHeader toggle={toggleModal}>Confirm Deletion</ModalHeader>
        <ModalBody>Are you sure you want to delete this pull record?</ModalBody>
        <ModalFooter>
          <Button color="secondary" onClick={toggleModal}>
            Cancel
          </Button>
          <Button color="danger" onClick={handleDelete}>
            Delete
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  );
};

export default PullTable;
