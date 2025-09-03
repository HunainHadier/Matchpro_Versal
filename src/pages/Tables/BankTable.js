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
import Loader from "../../components/Common/loader";

const BankTable = () => {
  const { authorizationToken, clientId, locationId } = useAuth();
  const BASE_URL = process.env.REACT_APP_BASE_URL;

  const today = new Date();
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [search, setSearch] = useState("");
  const [data, setData] = useState([]);
  const [allData, setAllData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [modal, setModal] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 20;

  const getBankList = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/GetBankList`, {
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

        const start = new Date(today).setHours(0, 0, 0, 0);
        const end = new Date(today).setHours(23, 59, 59, 999);

        const todayFiltered = result.filter((item) => {
          const itemDate = new Date(item.createdDate).getTime();
          return itemDate >= start && itemDate <= end;
        });

        setFilteredData(todayFiltered);
      } else {
        console.log("Error fetching bank list:", response);
      }
    } catch (error) {
      console.log("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getBankList();
  }, []);

  const applyFilters = () => {
    let filtered = [...allData];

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
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      filtered = filtered.filter((item) => {
        const itemDate = new Date(item.createdDate);
        return itemDate >= today && itemDate < tomorrow;
      });
    }

    if (search.trim() !== "") {
      const lowerSearch = search.toLowerCase();
      filtered = filtered.filter(
        (item) =>
          item.userName?.toLowerCase().includes(lowerSearch) ||
          item.comment?.toLowerCase().includes(lowerSearch) ||
          item.startingBalance?.toString().toLowerCase().includes(lowerSearch) ||
          item.endingBalance?.toString().toLowerCase().includes(lowerSearch)
      );
    }

    setFilteredData(filtered);
    setCurrentPage(1);
  };

  useEffect(() => {
    applyFilters();
  }, [search, startDate, endDate, allData]);

  const toggleModal = () => setModal(!modal);

  const handleDelete = async () => {
    try {
      const response = await fetch(`${BASE_URL}/DeleteDiposit?dipositId=${deleteId}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: authorizationToken,
          clientId,
          locationId,
        },
      });

      if (response.ok) {
        const updated = filteredData.filter((item) => item.id !== deleteId);
        setFilteredData(updated);
        toggleModal();
      } else {
        console.error("Failed to delete:", response);
      }
    } catch (error) {
      console.error("Error during deletion:", error);
    }
  };

  const indexOfLastRecord = currentPage * recordsPerPage;
  const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;
  const currentRecords = filteredData.slice(indexOfFirstRecord, indexOfLastRecord);
  const totalPages = Math.ceil(filteredData.length / recordsPerPage);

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
                <h3 className="mb-3">Bank List</h3>
                <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
                  <div className="d-flex gap-2 align-items-center">
                    <InputGroup style={{ maxWidth: "200px" }}>
                      <InputGroupText>🔍</InputGroupText>
                      <Input type="text" placeholder="Search" value={search} onChange={(e) => setSearch(e.target.value)} />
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
                  <Link to="/addbank">
                    <Button color="primary">Add New Bank</Button>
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
                      {currentRecords.length === 0 ? (
                        <tr>
                          <td colSpan="5" className="text-center">
                            No matching records found
                          </td>
                        </tr>
                      ) : (
                        currentRecords.map((item, idx) => (
                          <tr key={idx}>
                            <td>{item.amount}</td>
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
                              <Link to={`/updatebank/${item.id}`}>
                                <Pencil
                                  className="text-blue-500 cursor-pointer"
                                  size={18}
                                  style={{ marginRight: "10px" }}
                                />
                              </Link>
                              <Trash2
                                className="text-danger"
                                style={{ cursor: "pointer" }}
                                size={18}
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
                    Showing {Math.min(currentPage * recordsPerPage, filteredData.length)} of {filteredData.length} entries
                  </span>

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
          </div>

          <Modal isOpen={modal} toggle={toggleModal}>
            <ModalHeader toggle={toggleModal}>Confirm Deletion</ModalHeader>
            <ModalBody>Are you sure you want to delete this bank record?</ModalBody>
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
      )}
    </>
  );
};

export default BankTable;
