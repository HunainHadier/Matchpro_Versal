import React, { useState, useEffect } from "react";
import {
  Card, CardBody, Table, Button, Input, Modal, ModalHeader,
  ModalBody, ModalFooter, InputGroup, InputGroupText
} from "reactstrap";
import { Link } from "react-router-dom";
import { useAuth } from "store/auth";
import { Pencil, Trash2 } from "lucide-react";
import Loader from '../../components/Common/loader';

const ExpensetypeTable = () => {
  const [search, setSearch] = useState("");
  const [expenseType, setExpenseType] = useState([]);
  const [modal, setModal] = useState(false);
  const [selectedExpenseType, setSelectedExpenseType] = useState(null);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  const { authorizationToken, clientId, locationId } = useAuth();
  const BASE_URL = process.env.REACT_APP_BASE_URL;

  const toggle = () => setModal(!modal);
  const toggleErrorModal = () => setShowErrorModal(!showErrorModal);

  const getExpenseType = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/GetExpenseType`, {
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
        setExpenseType(data);
      } else {
        console.log("Error fetching data", response);
      }
    } catch (error) {
      console.log("Fetch error:", error);
    } finally {
      setLoading(false);
    }
  };

  const deleteExpenseTypeById = async (id) => {
    try {
      const response = await fetch(`${BASE_URL}/DeleteExpenseType?expenseTypeId=${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: authorizationToken,
        },
      });
      if (response.ok) {
        setExpenseType(expenseType.filter(item => item.id !== id));
        console.log("Deleted successfully");
      } else {
        console.log("Error deleting expense type", response);
      }
    } catch (error) {
      console.log("Delete error:", error);
    }
  };

  const confirmDelete = () => {
    if (selectedExpenseType) {
      deleteExpenseTypeById(selectedExpenseType.id);
      toggle();
    }
  };

  const cancelDelete = () => {
    setSelectedExpenseType(null);
    toggle();
  };

  const checkIfExpenseTypeInUse = async (expenseTypeName) => {
    try {
      const response = await fetch(`${BASE_URL}/CheckExpenseTypeInUse?expenseTypeName=${expenseTypeName}`, {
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
        return data.isInUse;
      } else {
        console.log("Error checking expense type usage", response);
      }
    } catch (error) {
      console.log("Error checking expense type usage:", error);
    }
    return false;
  };

  const handleExpenseTypeSelection = async (expenseTypeName) => {
    const isInUse = await checkIfExpenseTypeInUse(expenseTypeName);
    if (isInUse) {
      setShowErrorModal(true);
    } else {
      console.log("Expense type can be selected");
    }
  };

  useEffect(() => {
    getExpenseType();
  }, []);

  // Filtered data
  const filteredExpenseType = expenseType.filter(item =>
    item.name?.toLowerCase().includes(search.toLowerCase())
  );

  // Pagination calculations
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredExpenseType.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredExpenseType.length / itemsPerPage);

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
                <h3 className="mb-3">Expenses Type List</h3>
                <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
                  <InputGroup style={{ maxWidth: "200px" }}>
                    <InputGroupText>🔍</InputGroupText>
                    <Input
                      type="text"
                      placeholder="Search"
                      value={search}
                      onChange={e => {
                        setSearch(e.target.value);
                        setCurrentPage(1);
                      }}
                    />
                  </InputGroup>
                  <Link to="/addexpensetype">
                    <Button color="primary">Add New Expense Type</Button>
                  </Link>
                </div>

                <div className="table-responsive">
                  <Table className="table table-bordered table-striped text-center align-middle">
                    <thead className="table-light">
                      <tr>
                        <th>Expense Types</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentItems.length === 0 ? (
                        <tr>
                          <td colSpan="2">No matching records found</td>
                        </tr>
                      ) : (
                        currentItems.map((item, index) => (
                          <tr key={index}>
                            <td>{item.name}</td>
                            <td>
                              <Link to={`/expensetype/${item.id}`} onClick={() => handleExpenseTypeSelection(item.name)}>
                                <Pencil className="text-blue-500 cursor-pointer" size={18} style={{ marginRight: "10px" }} />
                              </Link>
                              <Trash2
                                className="text-danger cursor-pointer"
                                size={18}
                                style={{ cursor: "pointer" }}
                                onClick={() => { setSelectedExpenseType(item); toggle(); }}
                              />
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </Table>
                </div>

                {/* Pagination Controls */}
                <div className="d-flex justify-content-between align-items-center mt-3 flex-wrap">
                  <span className="mb-2 mb-md-0">
                    Showing {Math.min(currentPage * itemsPerPage, filteredExpenseType.length)} of {filteredExpenseType.length} entries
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

          {/* Error Modal */}
          <Modal isOpen={showErrorModal} toggle={toggleErrorModal}>
            <ModalHeader toggle={toggleErrorModal}>Expense Type Already In Use</ModalHeader>
            <ModalBody>
              This expense type is already being used by another user. Please select a different one.
            </ModalBody>
            <ModalFooter>
              <Button color="secondary" onClick={toggleErrorModal}>Close</Button>
            </ModalFooter>
          </Modal>

          {/* Delete Confirmation Modal */}
          <Modal isOpen={modal} toggle={toggle}>
            <ModalHeader toggle={toggle}>Confirm Deletion</ModalHeader>
            <ModalBody>
              Are you sure you want to delete this expense type? This action cannot be undone.
            </ModalBody>
            <ModalFooter>
              <Button color="secondary" onClick={cancelDelete}>Cancel</Button>
              <Button color="danger" onClick={confirmDelete}>Delete</Button>
            </ModalFooter>
          </Modal>
        </div>
      )}
    </>
  );
};

export default ExpensetypeTable;
