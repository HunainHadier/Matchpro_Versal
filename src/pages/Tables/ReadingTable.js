import React, { useState, useEffect } from "react"; 
import {
  Card,
  CardBody,
  Table,
  Button,
  Spinner,
  Input,
  Modal,
  ModalHeader,
  ModalBody,
} from "reactstrap";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { useAuth } from "store/auth";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

const ReadingTable = () => {
  const itemsPerPage = 15;
  const [allData, setAllData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [machineList, setMachineList] = useState([]); // Machine list from API
  const [filterDate, setFilterDate] = useState(new Date());
  const [loading, setLoading] = useState(false);
  const [editableRows, setEditableRows] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [userRole, setUserRole] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const BASE_URL = process.env.REACT_APP_BASE_URL;
  const { authorizationToken, clientId, locationId } = useAuth();

  useEffect(() => {
    const savedRows = localStorage.getItem("editableRows");
    if (savedRows) {
      setEditableRows(JSON.parse(savedRows));
    }

    const userData = JSON.parse(localStorage.getItem("data"));
    if (userData?.role) {
      setUserRole(userData.role);
    }
  }, []);

  useEffect(() => {
    fetchMachineList();
    fetchReadingList();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [allData, filterDate, machineList]);

  useEffect(() => {
    if (showSuccessModal) {
      const timer = setTimeout(() => setShowSuccessModal(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [showSuccessModal]);

  // Fetch machine list
  const fetchMachineList = async () => {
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
        const result = await response.json();
        setMachineList(result);
      } else {
        console.error("Failed to fetch machine list");
      }
    } catch (error) {
      console.error("Error fetching machine list:", error);
    }
  };

  // Fetch reading list
  const fetchReadingList = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `${BASE_URL}/MachineReading/GetMachineReadingList`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: authorizationToken,
            clientId,
            locationId,
          },
        }
      );

      if (response.ok) {
        const result = await response.json();
        setAllData(result);
      }
    } catch (error) {
      console.error("Error fetching data.", error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    if (!machineList.length) return;

    const selectedDateStr = new Date(filterDate).toISOString().split("T")[0];

    const todaysDataRaw = allData.filter((item) => {
      const itemDate = new Date(item.createdDate).toISOString().split("T")[0];
      return itemDate === selectedDateStr;
    });

    const yesterday = new Date(filterDate);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split("T")[0];

    const yesterdaysData = allData.filter((item) => {
      const itemDate = new Date(item.createdDate).toISOString().split("T")[0];
      return itemDate === yesterdayStr;
    });

    const yesterdayMap = {};
    yesterdaysData.forEach((item) => {
      yesterdayMap[item.machineId] = item;
    });

    const allMachineIds = new Set([
      ...todaysDataRaw.map((d) => d.machineId),
      ...yesterdaysData.map((d) => d.machineId),
    ]);

    const updatedFiltered = [];

    allMachineIds.forEach((machineId) => {
      const yesterday = yesterdayMap[machineId];
      const today = todaysDataRaw.find((d) => d.machineId === machineId);

      const oldIn = yesterday?.newIn ?? 0;
      const oldOut = yesterday?.newOut ?? 0;

      if (today) {
        updatedFiltered.push({
          ...today,
          oldIn,
          oldOut,
        });
      } else {
        updatedFiltered.push({
          machineId,
          oldIn,
          oldOut,
          newIn: 0,
          newOut: 0,
          createdDate: selectedDateStr,
          updatedBy: "",
          isGeneratedFromYesterday: true,
        });
      }
    });

    setFilteredData(updatedFiltered);
    setEditableRows({});
    localStorage.removeItem("editableRows");
    setCurrentPage(1);
  };

  const handleCurrChange = (rowIndex, key, value) => {
    setEditableRows((prev) => {
      const updated = {
        ...prev,
        [rowIndex]: {
          ...prev[rowIndex],
          [key]: key === "machineId" ? parseInt(value) : parseFloat(value),
        },
      };
      localStorage.setItem("editableRows", JSON.stringify(updated));
      return updated;
    });
  };

  // Helper: check if machine exists in machineList
  const isValidMachine = (machineId) => {
    return machineList.some(machine => parseInt(machine.name) === machineId);
  };

  // Save all edited rows
  const saveAllReadings = async () => {
    if (isSaving) return;

    const userData = JSON.parse(localStorage.getItem("data"));
    const userName = userData?.name || "Unknown";
    const todayStr = new Date().toISOString().split("T")[0];

    setIsSaving(true);

    try {
      const promises = [];

      Object.keys(editableRows).forEach((rowIndexStr) => {
        const rowIndex = parseInt(rowIndexStr);
        const edited = editableRows[rowIndex];
        if (!edited) return;

        const item = combinedRows[rowIndex];
        if (!item) return;

        // Check if machine is valid
        if (!isValidMachine(item.machineId)) return;

        const isUpdate = !!item.id;
        const itemDateStr = new Date(item.createdDate).toISOString().split("T")[0];

        if (userRole === "Employee" && itemDateStr !== todayStr) return;

        // Check if either newIn or newOut changed compared to original values
        const originalNewIn = item.newIn ?? 0;
        const originalNewOut = item.newOut ?? 0;
        const newInChanged = edited.newIn !== undefined && edited.newIn !== originalNewIn;
        const newOutChanged = edited.newOut !== undefined && edited.newOut !== originalNewOut;

        if (!newInChanged && !newOutChanged) {
          // No changes in either field, skip saving this row
          return;
        }

        const payload = {
          newIn: newInChanged ? edited.newIn : originalNewIn,
          newOut: newOutChanged ? edited.newOut : originalNewOut,
          currentDate: new Date().toISOString(),
          ...(isUpdate
            ? { id: item.id, updatedBy: userName, updatedDate: filterDate.toISOString() }
            : { machineId: item.machineId, addedBy: userName, createdDate: filterDate.toISOString() }),
        };

        const endpoint = isUpdate
          ? `${BASE_URL}/MachineReading/UpdateMachineReading`
          : `${BASE_URL}/MachineReading/SaveMachineReading`;

        const method = isUpdate ? "PUT" : "POST";

        const promise = fetch(endpoint, {
          method,
          headers: {
            "Content-Type": "application/json",
            Authorization: authorizationToken,
            clientId,
            locationId,
          },
          body: JSON.stringify(payload),
        });

        promises.push(promise);
      });

      if (promises.length > 0) {
        const responses = await Promise.all(promises);
        const allSuccessful = responses.every((response) => response.ok);

        if (allSuccessful) {
          setEditableRows({});
          localStorage.removeItem("editableRows");
          await fetchReadingList();
          setShowSuccessModal(true);
        } else {
          console.error("Some updates failed");
        }
      }
    } catch (error) {
      console.error("Bulk save error:", error);
    } finally {
      setIsSaving(false);
    }
  };

  // Save single reading on Enter key press
  const saveSingleReading = async (rowIndex) => {
    if (isSaving) return;

    const userData = JSON.parse(localStorage.getItem("data"));
    const userName = userData?.name || "Unknown";
    const todayStr = new Date().toISOString().split("T")[0];

    const edited = editableRows[rowIndex];
    if (!edited) return;

    const item = combinedRows[rowIndex];
    if (!item) return;

    // Check if machine is valid
    if (!isValidMachine(item.machineId)) return;

    const isUpdate = !!item.id;
    const itemDateStr = new Date(item.createdDate).toISOString().split("T")[0];

    if (userRole === "Employee" && itemDateStr !== todayStr) return;

    const originalNewIn = item.newIn ?? 0;
    const originalNewOut = item.newOut ?? 0;
    const newInChanged = edited.newIn !== undefined && edited.newIn !== originalNewIn;
    const newOutChanged = edited.newOut !== undefined && edited.newOut !== originalNewOut;

    if (!newInChanged && !newOutChanged) {
      // Nothing changed
      return;
    }

    const payload = {
      newIn: newInChanged ? edited.newIn : originalNewIn,
      newOut: newOutChanged ? edited.newOut : originalNewOut,
      currentDate: new Date().toISOString(),
      ...(isUpdate
        ? { id: item.id, updatedBy: userName, updatedDate: filterDate.toISOString() }
        : { machineId: item.machineId, addedBy: userName, createdDate: filterDate.toISOString() }),
    };

    setIsSaving(true);

    try {
      const endpoint = isUpdate
        ? `${BASE_URL}/MachineReading/UpdateMachineReading`
        : `${BASE_URL}/MachineReading/SaveMachineReading`;

      const method = isUpdate ? "PUT" : "POST";

      const response = await fetch(endpoint, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: authorizationToken,
          clientId,
          locationId,
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        setEditableRows((prev) => {
          const updated = { ...prev };
          delete updated[rowIndex];
          localStorage.setItem("editableRows", JSON.stringify(updated));
          return updated;
        });
        await fetchReadingList();
        setShowSuccessModal(true);
      } else {
        console.error("Update failed for row", rowIndex);
      }
    } catch (error) {
      console.error("Error saving single reading:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleKeyDown = (e, rowIndex, item) => {
    if (e.key === "Enter") {
      saveSingleReading(rowIndex);
    }
  };

  const getLatestUpdateInfo = () => {
    if (!filteredData.length) return null;
    const editedRows = filteredData.filter((item) => item.updatedBy);
    if (!editedRows.length) return null;
    const latest = editedRows[editedRows.length - 1];
    return {
      name: latest.updatedBy || "—",
      date: latest.createdDate ? new Date(latest.createdDate).toLocaleString() : '',
    };
  };

  const handleExport = () => {
    const exportData = currentData.map((item) => {
      const netIn = item.newIn - item.oldIn;
      const netOut = item.newOut - item.oldOut;
      const netProfit = netIn - netOut;
      const ltHold = item.oldIn !== 0 ? (((item.oldIn - item.oldOut) / item.oldIn) * 100).toFixed(2) : 0;

      // Get machine info from machine list
      const machineInfo = machineList.find(m => parseInt(m.name) === item.machineId);
      const machineName = machineInfo ? machineInfo.name : item.machineId;

      return {
        MACHINE: machineName,
        "PREV IN": item.oldIn,
        "PREV OUT": item.oldOut,
        "CURR IN": item.newIn,
        "CURR OUT": item.newOut,
        "NET IN": netIn,
        "NET OUT": netOut,
        "NET PROFIT": netProfit,
        "LT HOLD": `${ltHold}%`,
      };
    });

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Machine Readings");
    const excelBuffer = XLSX.write(workbook, { type: "array", bookType: "xlsx" });
    const blob = new Blob([excelBuffer], { type: "application/octet-stream" });
    saveAs(blob, "Machine_Readings.xlsx");
  };

  // Generate 150 rows
  const allRows = Array.from({ length: 150 }, (_, i) => {
    const machineId = i + 1;
    const existingData = filteredData.find(item => item.machineId === machineId);
    
    if (existingData) {
      return existingData;
    } else {
      return {
        id: null,
        machineId: machineId,
        oldIn: 0,
        oldOut: 0,
        newIn: 0,
        newOut: 0,
        createdDate: filterDate.toISOString().split("T")[0],
        isGeneratedFromYesterday: false,
      };
    }
  });

  const combinedRows = allRows;
  const totalPages = Math.ceil(combinedRows.length / itemsPerPage);
  const indexOfLast = currentPage * itemsPerPage;
  const indexOfFirst = indexOfLast - itemsPerPage;
  const currentData = combinedRows.slice(indexOfFirst, indexOfLast);
  const latestUpdate = getLatestUpdateInfo();
  const todayStr = new Date().toISOString().split("T")[0];

  return (
    <div className="flex justify-center bg-gray-50 min-h-screen">
      <div
        className="bg-white shadow-xl rounded-2xl p-5 w-full md:max-w-7xl mx-auto"
        style={{ maxWidth: "1100px", marginTop: "110px", marginBottom: "80px" }}
      >
        <Card>
          <CardBody>
            <h3 className="mb-4">Machine Reading</h3>
            <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-3">
              <div>
                <label className="me-2 fw-bold">Filter by Date:</label>
                <DatePicker
                  selected={filterDate}
                  onChange={(date) => setFilterDate(date)}
                  dateFormat="MM-dd-yyyy"
                  className="form-control"
                />
              </div>
              <div className="d-flex gap-2">
                <Button
                  color="success"
                  onClick={saveAllReadings}
                  disabled={isSaving || Object.keys(editableRows).length === 0}
                >
                  {isSaving ? <Spinner size="sm" /> : "Save All Changes"}
                </Button>
                <Button color="primary" onClick={handleExport}>
                  Export to Excel
                </Button>
              </div>
            </div>

            {loading ? (
              <div className="text-center p-4">
                <Spinner color="primary" />
                <p>Loading data...</p>
              </div>
            ) : (
              <div className="table-responsive">
                <Table className="table table-bordered table-striped text-center align-middle">
                  <thead className="table-light">
                    <tr>
                      <th>MACHINE</th>
                      <th>PREV IN</th>
                      <th>PREV OUT</th>
                      <th>CURR IN</th>
                      <th>CURR OUT</th>
                      <th>NET IN</th>
                      <th>NET OUT</th>
                      <th>NET PROFIT</th>
                      <th>LT HOLD</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentData.map((item, idx) => {
                      const rowIndex = indexOfFirst + idx;
                      const edited = editableRows[rowIndex] || {};
                      const newIn = edited.newIn ?? item.newIn ?? 0;
                      const newOut = edited.newOut ?? item.newOut ?? 0;
                      const machineId = edited.machineId ?? item.machineId;
                      const netIn = newIn - item.oldIn;
                      const netOut = newOut - item.oldOut;
                      const netProfit = netIn - netOut;
                      const ltHold =
                        item.oldIn !== 0
                          ? (((item.oldIn - item.oldOut) / item.oldIn) * 100).toFixed(2)
                          : 0;
                      const itemDateStr = new Date(item.createdDate)
                        .toISOString()
                        .split("T")[0];

                      const machineIsValid = isValidMachine(machineId);
                      const isEditable =
                        machineIsValid &&
                        (userRole !== "Employee" || itemDateStr === todayStr);

                      const machineInfo = machineList.find(m => parseInt(m.name) === machineId);

                      return (
                        <tr 
                          key={rowIndex} 
                          className={!machineIsValid ? "table-secondary" : ""}
                          style={!machineIsValid ? { opacity: 0.6 } : {}}
                        >
                          <td>{machineInfo ? machineInfo.name : `${machineId}`}</td>
                          <td>{item.oldIn}</td>
                          <td>{item.oldOut}</td>
                          <td>
                            <Input
                              type="number"
                              min={0}
                              step={1}
                              value={newIn}
                              disabled={!isEditable}
                              onChange={(e) =>
                                handleCurrChange(rowIndex, "newIn", e.target.value)
                              }
                              onKeyDown={(e) => handleKeyDown(e, rowIndex, item)}
                            />
                          </td>
                          <td>
                            <Input
                              type="number"
                              min={0}
                              step={1}
                              value={newOut}
                              disabled={!isEditable}
                              onChange={(e) =>
                                handleCurrChange(rowIndex, "newOut", e.target.value)
                              }
                              onKeyDown={(e) => handleKeyDown(e, rowIndex, item)}
                            />
                          </td>
                          <td>{netIn}</td>
                          <td>{netOut}</td>
                          <td>{netProfit}</td>
                          <td>{ltHold}%</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </Table>
              </div>
            )}

            {/* Pagination */}
            <div className="d-flex justify-content-end align-items-center gap-2 mt-3 flex-wrap">
              <Button
                color="primary"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(currentPage - 1)}
              >
                Prev
              </Button>
              <span>
                Page {currentPage} of {totalPages}
              </span>
              <Button
                color="primary"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(currentPage + 1)}
              >
                Next
              </Button>
            </div>

            {/* Success Modal */}
            <Modal
              isOpen={showSuccessModal}
              toggle={() => setShowSuccessModal(false)}
              backdrop={true}
              fade={true}
            >
              <ModalHeader toggle={() => setShowSuccessModal(false)}>
                Success
              </ModalHeader>
              <ModalBody>Data saved successfully!</ModalBody>
            </Modal>

            {/* Last updated info */}
            {latestUpdate && (
              <div className="mt-3" style={{ textAlign: "left" }}>
                <small>
                  Last Updated By: {latestUpdate.name}
                </small>
              </div>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
};

export default ReadingTable;