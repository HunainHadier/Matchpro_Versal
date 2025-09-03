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
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { useAuth } from "store/auth";
import { Link } from "react-router-dom";
import { Pencil, Trash2, X } from "lucide-react";
import Loader from "../../components/Common/loader";

const MatchTable = () => {
  // Default startDate = start of today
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

  const [search, setSearch] = useState("");
  const [allData, setAllData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [deleteModal, setDeleteModal] = useState(false);
  const [imageModal, setImageModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState("");
  const [itemToDelete, setItemToDelete] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;
  const BASE_URL = process.env.REACT_APP_BASE_URL;
  const { authorizationToken, clientId, locationId } = useAuth();
  

  // Pagination calculations
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredData.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  useEffect(() => {
    getMatchList();
  }, []);

  // const getMatchList = async () => {
  //   setLoading(true);
  //   try {
  //     const response = await fetch(`${BASE_URL}/GetMatchPoint`, {
  //       method: "GET",
  //       headers: {
  //         "Content-Type": "application/json",
  //         Authorization: authorizationToken,
  //         clientId,
  //         locationId,
  //       },
  //     });
  //     if (response.ok) {
  //       const result = await response.json();
  //       setAllData(result);
  //       filterData(result, search, startDate, endDate);
  //     } else {
  //       console.error("Error fetching match data");
  //     }
  //   } catch (error) {
  //     console.error("Fetch error:", error);
  //   } finally {
  //     setLoading(false);
  //   }
  // };


  const getMatchList = async () => {
    setLoading(true);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000); // ⏱ Abort if more than 7 sec

    try {
      const response = await fetch(`${BASE_URL}/GetMatchPoint`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: authorizationToken,
          clientId,
          locationId,
        },
        signal: controller.signal
      });

      clearTimeout(timeoutId); // ✅ Clear timeout if success

      if (response.ok) {
        const result = await response.json();
        setAllData(result);
        filterData(result, search, startDate, endDate);
      } else {
        console.error("Error fetching match data");
      }
    } catch (error) {
      if (error.name === "AbortError") {
        console.warn("⏱ Fetch request timed out after 7 seconds");
      } else {
        console.error("Fetch error:", error);
      }
    } finally {
      setLoading(false);
    }
  };


  const deleteMatchById = async (id) => {
    try {
      const response = await fetch(`${BASE_URL}/DeleteTransaction?id=${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: authorizationToken,
        },
      });
      if (response.ok) {
        setDeleteModal(false);
        getMatchList();
      } else {
        console.error("Delete failed");
      }
    } catch (error) {
      console.error("Error deleting match:", error);
    }
  };

  const toggleDeleteModal = (id) => {
    setItemToDelete(id);
    setDeleteModal(!deleteModal);
  };

  const toggleImageModal = (imageUrl) => {
    setSelectedImage(imageUrl || "");
    setImageModal(!imageModal);
  };

  const filterData = (dataList, searchText, start, end) => {
    let result = [...dataList];

    if (start && end) {
      const s = new Date(start);
      s.setHours(0, 0, 0, 0);
      const e = new Date(end);
      e.setHours(23, 59, 59, 999);
      result = result.filter((item) => {
        const date = new Date(item.createdDate);
        return date >= s && date <= e;
      });
    } else {
      result = [...dataList];
    }

    if (searchText.trim() !== "") {
      const lowerSearch = searchText.toLowerCase();
      result = result.filter(
        (item) =>
          item.userName?.toLowerCase().includes(lowerSearch) ||
          item.comment?.toLowerCase().includes(lowerSearch) ||
          item.startingBalance?.toString().toLowerCase().includes(lowerSearch) ||
          item.endingBalance?.toString().toLowerCase().includes(lowerSearch)
      );
    }

    setFilteredData(result);
  };

  useEffect(() => {
    filterData(allData, search, startDate, endDate);
  }, [search, startDate, endDate, allData]);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US");
  };

  return (
    <>
      {loading ? (
        <div
          className="d-flex justify-content-center align-items-center"
          style={{ height: "80vh" }}
        >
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
                <h4 className="mb-3">Match Points List</h4>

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
                        <th>Customer</th>
                        <th>Points</th>
                        <th>Machine Number</th>
                        <th>Match Point Photo</th>

                        <th>Added By</th>
                        <th>Created Date</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredData.length === 0 ? (
                        <tr>
                          <td colSpan="8" className="text-center text-muted">
                            No matching records found
                          </td>
                        </tr>
                      ) : (
                        filteredData.map((item, idx) => (
                          <tr key={idx}>
                            <td>{item.customerFirstName + " " + item.customerLastName}</td>
                            <td>{item.points}</td>
                            <td>{item.machineName}</td>
                            {/* <td>
                              {item.photo ? (
                                <img
                                  src={item.photo}
                                  alt="Customer"
                                  width="60"
                                  height="60"
                                  style={{
                                    borderRadius: "50%",
                                    objectFit: "cover",
                                    display: "block",
                                    border: "3px double lightgrey",
                                    padding: "2px",
                                    cursor: "pointer"
                                  }}
                                  onClick={() => toggleImageModal(item.photo)}
                                />
                              ) : (
                                "N/A"
                              )}
                            </td> */}

                            <td style={{ textAlign: "center", verticalAlign: "middle" }}>
                              {item.photo ? (
                                <img
                                  src={`${process.env.REACT_APP_BASE_Media_URL}${item.photo?.startsWith("/") ? item.photo.slice(1) : item.photo}`}
                                  alt="Customer"
                                  width="60"
                                  height="60"
                                  referrerPolicy="no-referrer"
                                  style={{
                                    borderRadius: "50%",
                                    objectFit: "cover",
                                    display: "block",
                                    border: "3px double lightgrey",
                                    padding: "2px",
                                    cursor: "pointer",
                                    margin: "0 auto" // ✅ Image center horizontally
                                  }}
                                  onClick={() =>
                                    toggleImageModal(
                                      `${process.env.REACT_APP_BASE_Media_URL}${item.photo?.startsWith("/") ? item.photo.slice(1) : item.photo}`
                                    )
                                  }
                                />
                              ) : (
                                "N/A"
                              )}
                            </td>




                            <td>{item.userName}</td>
                            {/* <td>{formatDate(item.createdDate)}</td> */}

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
                              <Link to={`/updateMatchPoint/${item.id}`}>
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
                                onClick={() => toggleDeleteModal(item.id)}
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

          {/* Delete confirmation modal */}
          <Modal isOpen={deleteModal} toggle={() => setDeleteModal(!deleteModal)}>
            <ModalHeader toggle={() => setDeleteModal(!deleteModal)}>Confirm Deletion</ModalHeader>
            <ModalBody>Are you sure you want to delete this match?</ModalBody>
            <ModalFooter>
              <Button color="secondary" onClick={() => setDeleteModal(false)}>
                Cancel
              </Button>
              <Button
                color="danger"
                onClick={() => {
                  if (itemToDelete) deleteMatchById(itemToDelete);
                }}
              >
                Delete
              </Button>
            </ModalFooter>
          </Modal>

          {/* Image preview modal */}
          <Modal isOpen={imageModal} toggle={() => toggleImageModal("")} size="lg">
            <ModalHeader>
              <div className="d-flex justify-content-between align-items-center w-100">
                <span>Image Preview</span>
                <Button
                  color="link"
                  onClick={() => toggleImageModal("")}
                  className="p-0"
                >
                  <X size={24} />
                </Button>
              </div>
            </ModalHeader>
            <ModalBody className="d-flex justify-content-center align-items-center">
              {selectedImage ? (
                <img
                  src={selectedImage}
                  alt="Enlarged preview"
                  style={{
                    maxWidth: '100%',
                    maxHeight: '70vh',
                    objectFit: 'contain'
                  }}
                />
              ) : (
                <div className="text-muted">No image available</div>
              )}
            </ModalBody>
          </Modal>
        </div>
      )}
    </>
  );
};

export default MatchTable;