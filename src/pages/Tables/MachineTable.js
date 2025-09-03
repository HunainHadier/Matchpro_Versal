import React, { useState, useEffect } from "react";
import {
  Card,
  CardBody,
  Table,
  Button,
  InputGroup,
  InputGroupText,
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Input,
} from "reactstrap";
import { Link } from "react-router-dom";
import { useAuth } from "store/auth";
import { Pencil, Trash2 } from "lucide-react";
import Loader from "../../components/Common/loader";

const MachineTable = () => {
  const BASE_URL = process.env.REACT_APP_BASE_URL;
  const [machine, setMachine] = useState([]);
  const [filteredMachines, setFilteredMachines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 25;

  const { authorizationToken, clientId, locationId } = useAuth();

  const [modal, setModal] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  const toggle = () => setModal(!modal);

  const getMachineList = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/getMachineList/`, {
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
        setMachine(data);
        setFilteredMachines(data);
      } else {
        console.log("error", response);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (id) => {
    setSelectedId(id);
    toggle();
  };

  const confirmDelete = async () => {
    try {
      const response = await fetch(`${BASE_URL}/DeleteMachine?machineId=${selectedId}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: authorizationToken,
        },
      });
      if (response.ok) {
        await response.json();
        toggle();
        getMachineList();
      } else {
        console.log("error", response);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const cancelDelete = () => {
    toggle();
    setSelectedId(null);
  };

  useEffect(() => {
    getMachineList();
  }, []);

  // useEffect(() => {
  //   const lowerSearch = search.toLowerCase();
  //   const filtered = machine.filter((item) => {
  //     const matchesSearch =
  //       item.name?.toLowerCase().includes(lowerSearch) ||
  //       item.machineType?.toLowerCase().includes(lowerSearch) ||
  //       item.description?.toLowerCase().includes(lowerSearch) ||
  //       item.createdDate?.toLowerCase().includes(lowerSearch) ||
  //       item.addedBy?.toLowerCase().includes(lowerSearch);

  //     const matchesStatus =
  //       statusFilter === "all"
  //         ? true
  //         : statusFilter === "active"
  //         ? item.isActive
  //         : !item.isActive;

  //     return matchesSearch && matchesStatus;
  //   });

  //   setFilteredMachines(filtered);
  //   setCurrentPage(1); // Reset page when filter changes
  // }, [search, statusFilter, machine]);

  // Pagination logic
  
  useEffect(() => {
  const lowerSearch = search.toLowerCase();
  const filtered = machine.filter((item) => {
    const matchesSearch =
      item.name?.toLowerCase().includes(lowerSearch) ||
      item.machineType?.toLowerCase().includes(lowerSearch) ||
      item.description?.toLowerCase().includes(lowerSearch) ||
      item.createdDate?.toLowerCase().includes(lowerSearch) ||
      item.addedBy?.toLowerCase().includes(lowerSearch);

    const matchesStatus =
      statusFilter === "all"
        ? true
        : statusFilter === "active"
        ? item.isActive
        : !item.isActive;

    return matchesSearch && matchesStatus;
  });

  // ✅ Sort by machine number (name) ascending
  const sorted = [...filtered].sort((a, b) =>
    a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" })
  );

  setFilteredMachines(sorted);
  setCurrentPage(1); // Reset page when filter changes
}, [search, statusFilter, machine]);

  
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredMachines.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredMachines.length / itemsPerPage);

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
                <h3 className="mb-3">Machines List</h3>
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

                    <div style={{ minWidth: "150px", marginRight: "200px" }}>
                      <Input
                        id="statusFilter"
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
                  <Link to="/addmachinedetails">
                    <Button color="primary" className="mt-3 mt-md-0">
                      Add New Machine
                    </Button>
                  </Link>
                </div>
                <div className="table-responsive">
                  <Table className="table table-bordered table-striped text-center align-middle">
                    <thead className="table-light">
                      <tr>
                        <th>Machine Number</th>
                        <th>Machine Types</th>
                        <th>Machine Description</th>
                        <th>Status</th>
                        <th>Added By</th>
                        <th>Created Date</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentItems.length === 0 ? (
                        <tr>
                          <td colSpan="7">No records found</td>
                        </tr>
                      ) : (
                        currentItems.map((item) => (
                          <tr key={item.id}>
                            <td>{item.name}</td>
                            <td>{item.machineType}</td>
                            <td>{item.description}</td>
                            <td>{item.isActive ? "Active" : "Inactive"}</td>
                            <td>{item.addedBy ?? "N/A"}</td>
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
                              <Link to={`/updatemachine/${item.id}`}>
                                <Pencil className="text-primary cursor-pointer me-2" size={18} />
                              </Link>
                              <Trash2
                                className="text-danger cursor-pointer"
                                size={18}
                                style={{ cursor: "pointer" }}
                                onClick={() => handleDeleteClick(item.id)}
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
                    Showing {Math.min(currentPage * itemsPerPage, filteredMachines.length)} of {filteredMachines.length} entries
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
              Are you sure you want to delete this machine? This action cannot be undone.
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
      )}
    </>
  );
};

export default MachineTable;
