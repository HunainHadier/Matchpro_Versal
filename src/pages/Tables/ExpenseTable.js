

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
import "react-datepicker/dist/react-datepicker.css";
import { Pencil, Trash2 } from "lucide-react";
import Loader from '../../components/Common/loader';

const ExpenseTable = () => {
  // Set default startDate and endDate to today's date (midnight start, end of day)
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const todayEnd = new Date();
  todayEnd.setHours(23, 59, 59, 999);

  const [search, setSearch] = useState("");
  const [expenses, setExpenses] = useState([]);
  const [allData, setAllData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [startDate, setStartDate] = useState(todayStart);
  const [endDate, setEndDate] = useState(todayEnd);
  const [modal, setModal] = useState(false);
  const [expenseToDelete, setExpenseToDelete] = useState(null);
  const BASE_URL = process.env.REACT_APP_BASE_URL;
  const { authorizationToken, clientId, locationId } = useAuth();
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const indexOfLast = currentPage * itemsPerPage;
  const indexOfFirst = indexOfLast - itemsPerPage;
  const currentData = filteredData.slice(indexOfFirst, indexOfLast);


  const getExpenseList = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/GetExpenseList`, {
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
        setExpenses(data);
        setAllData(data);

        // Filter by default today's date range
        const filteredToday = data.filter(item => {
          const itemDate = new Date(item.createdDate);
          return itemDate >= todayStart && itemDate <= todayEnd;
        });
        setFilteredData(filteredToday);
      } else {
        console.log("error", response);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const deleteExpenseById = async (id) => {
    try {
      const response = await fetch(`${BASE_URL}/DeleteExpense?expenseId=${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: authorizationToken,
        },
      });
      if (response.ok) {
        const data = await response.json();
        console.log(data);
        setModal(false);
        getExpenseList();
      } else {
        console.log("error", response);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const toggleModal = (id) => {
    setExpenseToDelete(id);
    setModal(!modal);
  };

  useEffect(() => {
    getExpenseList();
  }, []);

  const applyFilters = () => {
    let filtered = [...allData];

    if (startDate && endDate) {
      // Normalize startDate and endDate to proper range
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

    setFilteredData(filtered);
  };

  useEffect(() => {
    applyFilters();
  }, [search, startDate, endDate, allData]);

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
                <h3 className="mb-3">Expense List</h3>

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

                  <Link to="/addexpensedetails">
                    <Button color="primary">Add New Expense</Button>
                  </Link>
                </div>

                <div className="table-responsive">
                  <Table className="table table-bordered table-striped text-center align-middle">
                    <thead className="table-light">
                      <tr>
                        <th>Expense Types</th>
                        <th>Amount</th>
                        <th>Comments</th>
                        <th>Added By</th>
                        <th>Created Date</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredData.length === 0 ? (
                        <tr>
                          <td colSpan="6" className="text-center">
                            No matching records found
                          </td>
                        </tr>
                      ) : (
                        filteredData.map((item, idx) => (
                          <tr key={item.id || idx}>
                            <td>{item.expenseType}</td>
                            <td>{item.amount}</td>
                            <td>{item.comment}</td>
                            <td>{item.addedBy}</td>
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
                              <Link to={`/updateexpense/${item.id}`}>
                                <Pencil
                                  className="text-blue-500 cursor-pointer"
                                  size={18}
                                  style={{ marginRight: "10px" }}
                                />
                              </Link>
                              <Trash2
                                className="text-danger "
                                style={{ cursor: "pointer" }}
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
          <Modal isOpen={modal} toggle={() => setModal(!modal)}>
            <ModalHeader toggle={() => setModal(!modal)}>Confirm Deletion</ModalHeader>
            <ModalBody>Are you sure you want to delete this expense?</ModalBody>
            <ModalFooter>
              <Button color="secondary" onClick={() => setModal(false)}>
                Cancel
              </Button>
              <Button color="danger" onClick={() => deleteExpenseById(expenseToDelete)}>
                Confirm
              </Button>
            </ModalFooter>
          </Modal>
        </div>
      )}
    </>
  );
};

export default ExpenseTable;
