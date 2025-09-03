import React, { useState, useEffect } from "react";
import {
  Table,
  Button,
  Input,
  FormGroup,
  Label,
  Modal,
  ModalHeader,
  ModalBody,
  Spinner,
} from "reactstrap";
import DatePicker from "react-datepicker";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { useAuth } from "store/auth";

const user = JSON.parse(localStorage.getItem("data"));
const userRole = user?.role || "";

const PointReportTable = () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [expenseData, setExpenseData] = useState([]);
  const [readingData, setReadingData] = useState([]);
  const [filteredExpenses, setFilteredExpenses] = useState([]);
  const [filteredReadings, setFilteredReadings] = useState([]);
  const [filterDate, setFilterDate] = useState(today);
  const [lastUpdatedBy, setLastUpdatedBy] = useState("");
  const [existingRecordId, setExistingRecordId] = useState(null);

  // Individual loading states
  const [expenseLoading, setExpenseLoading] = useState(false);
  const [netPLLoading, setNetPLLoading] = useState(false);
  const [bankLoading, setBankLoading] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);

  const [bankData, setBankData] = useState([
    { item: "SB", key: "sb", value: "0" },
    { item: "EB", key: "eb", value: "0" },
    { item: "Loan Return", key: "loanReturn", value: "0" },
    { item: "Safe", key: "safe", value: "0" },
    { item: "Take Home", key: "takeHome", value: "0" },
    { item: "Net Profit", key: "netProfit", value: "0", isTotal: true },
  ]);

  const BASE_URL = process.env.REACT_APP_BASE_URL;
  const { authorizationToken, clientId, locationId } = useAuth();

  const isToday = filterDate?.toDateString() === today.toDateString();
  const isEmployee = userRole === "Employee";
  const canEdit = !isEmployee || isToday;

  // Safe parse helper
  const safeParse = (val) => {
    const num = parseFloat(val);
    return isNaN(num) ? 0 : num;
  };

  const getExpenseList = async () => {
    setExpenseLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/GetExpenseList`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: authorizationToken,
          clientId,
          locationId,
        },
      });
      if (response.ok) {
        const data = await response.json();
        console.log('Expense data received:', data);
        setExpenseData(data);
      }
    } catch (error) {
      console.error("Error fetching expenses:", error);
    } finally {
      setExpenseLoading(false);
    }
  };

  const fetchReadingList = async () => {
    setNetPLLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/MachineReading/GetMachineReadingList`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: authorizationToken,
          clientId,
          locationId,
        },
      });
      if (response.ok) {
        const result = await response.json();
        console.log('Reading data received:', result);
        setReadingData(result);
      }
    } catch (error) {
      console.error("Error fetching readings", error);
    } finally {
      setNetPLLoading(false);
    }
  };

  const BankMonthlyReport = async (dateToCheck) => {
    setBankLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/MatchPointReport/GetAllBankReports`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: authorizationToken,
          clientId,
          locationId,
        },
      });

      if (response.ok) {
        const result = await response.json();
        const matchedData = result.find((entry) => {
          const d = new Date(entry.createdDate);
          return (
            d.getFullYear() === dateToCheck.getFullYear() &&
            d.getMonth() === dateToCheck.getMonth() &&
            d.getDate() === dateToCheck.getDate()
          );
        });

        if (matchedData) {
          setExistingRecordId(matchedData.id || matchedData._id || null);
          setBankData((prev) =>
            prev.map((item) => ({
              ...item,
              value: matchedData[item.key] || "0",
            }))
          );
          setLastUpdatedBy(matchedData.updatedBy || "");
        } else {
          setExistingRecordId(null);
          setBankData((prev) => prev.map((item) => ({ ...item, value: "0" })));
          setLastUpdatedBy("");
        }
      }
    } catch (error) {
      console.error("Error fetching bank data", error);
    } finally {
      setBankLoading(false);
    }
  };

  useEffect(() => {
    getExpenseList();
    fetchReadingList();
  }, []);

  useEffect(() => {
    const filterByDate = (dataList) => {
      if (!filterDate) return [];
      return dataList.filter((item) => {
        const d = new Date(item.createdDate);
        return (
          d.getFullYear() === filterDate.getFullYear() &&
          d.getMonth() === filterDate.getMonth() &&
          d.getDate() === filterDate.getDate()
        );
      });
    };

    const filteredExpensesResult = filterByDate(expenseData);
    const filteredReadingsResult = filterByDate(readingData);
    
    console.log('Filtered expenses:', filteredExpensesResult);
    console.log('Filtered readings:', filteredReadingsResult);
    
    setFilteredExpenses(filteredExpensesResult);
    setFilteredReadings(filteredReadingsResult);
    BankMonthlyReport(filterDate);
  }, [filterDate, expenseData, readingData]);

  const handleBankInputChange = (index, newValue) => {
    if (!canEdit) return;

    const updated = [...bankData];
    updated[index].value = newValue;

    const getVal = (key) => safeParse(updated.find((i) => i.key === key)?.value);

    const netProfit =
      getVal("eb") + getVal("safe") + getVal("takeHome") - getVal("loanReturn") - getVal("sb");

    const netProfitIndex = updated.findIndex((i) => i.key === "netProfit");
    if (netProfitIndex !== -1) {
      updated[netProfitIndex].value = netProfit.toFixed(2);
    }

    setBankData(updated);
  };

  // Local date formatter helper
  const formatLocalDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const handleBankSave = async () => {
    if (!canEdit) return;

    setSaveLoading(true);

    // Local date instead of UTC ISO string
    const formattedDate = formatLocalDate(filterDate);

    const payload = {
      date: formattedDate,
      month: formattedDate.slice(0, 7),
      createdDate: formattedDate,
      updatedBy: user?.name || "Unknown",
    };

    if (existingRecordId) {
      payload.id = existingRecordId;
    }

    bankData.forEach((item) => {
      payload[item.key] = item.value || "0";
    });

    try {
      let apiEndpoint;
      let httpMethod;

      if (existingRecordId) {
        apiEndpoint = `${BASE_URL}/MatchPointReport/UpdateBankReport`;
        httpMethod = "PUT";
      } else {
        const hasNonZeroValues = bankData.some(
          (item) => item.key !== "netProfit" && safeParse(item.value) !== 0
        );

        if (!hasNonZeroValues) {
          setSaveLoading(false);
          console.log("No data to save - all values are 0");
          return;
        }

        apiEndpoint = `${BASE_URL}/MatchPointReport/SaveBankReport`;
        httpMethod = "POST";
      }

      const response = await fetch(apiEndpoint, {
        method: httpMethod,
        headers: {
          "Content-Type": "application/json",
          Authorization: authorizationToken,
          clientId,
          locationId,
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const result = await response.json();
        setShowSuccessModal(true);

        if (!existingRecordId && result.id) {
          setExistingRecordId(result.id);
        }

        setLastUpdatedBy(user?.name || "Unknown");
      } else {
        console.error("Save/Update failed:", await response.text());
      }
    } catch (error) {
      console.error("Save/Update error:", error);
    } finally {
      setSaveLoading(false);
    }
  };

  // Fixed Machine In/Out calculation - checking for both newIn/newOut and netIn/netOut
  const machineIn = filteredReadings.reduce((sum, i) => {
    const value = i.newIn !== undefined ? i.newIn : i.netIn;
    console.log('Machine In item:', i, 'Value used:', value);
    return sum + safeParse(value);
  }, 0);

  const machineOut = filteredReadings.reduce((sum, i) => {
    const value = i.newOut !== undefined ? i.newOut : i.netOut;
    console.log('Machine Out item:', i, 'Value used:', value);
    return sum + safeParse(value);
  }, 0);

  const totalExpenses = filteredExpenses.reduce((sum, i) => sum + safeParse(i.amount), 0);
  const netPL = machineIn - machineOut - totalExpenses;

  console.log('Final calculations:', {
    machineIn,
    machineOut,
    totalExpenses,
    netPL
  });

  const netProfit = safeParse(bankData.find((i) => i.key === "netProfit")?.value);
  const overShort = netProfit - netPL;

  const handleExport = () => {
    const wb = XLSX.utils.book_new();

    const expensesSheet = XLSX.utils.aoa_to_sheet([
      ["Item", "Value"],
      ...filteredExpenses.map((e) => [e.expenseType, e.amount]),
      ["Total", totalExpenses.toFixed(2)],
    ]);
    XLSX.utils.book_append_sheet(wb, expensesSheet, "Expenses");

    const netPLSheet = XLSX.utils.aoa_to_sheet([
      ["Item", "Value"],
      ["Machine In", machineIn.toFixed(2)],
      ["Machine Out", machineOut.toFixed(2)],
      ["Total Expenses", totalExpenses.toFixed(2)],
      ["Net P/L", netPL.toFixed(2)],
    ]);
    XLSX.utils.book_append_sheet(wb, netPLSheet, "Net PL");

    const bankSheet = XLSX.utils.aoa_to_sheet([
      ["Item", "Value"],
      ...bankData.map((item) => [item.item, item.value]),
      ["Over/Short", overShort.toFixed(2)],
    ]);
    XLSX.utils.book_append_sheet(wb, bankSheet, "Bank");

    const wbout = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    saveAs(new Blob([wbout], { type: "application/octet-stream" }), "PointReport.xlsx");
  };

  return (
    <div className="flex justify-center bg-gray-50 min-h-screen">
      <div
        className="bg-white shadow-xl rounded-2xl p-5 w-full md:max-w-7xl mx-auto"
        style={{ maxWidth: "1100px", marginTop: "110px", marginBottom: "80px" }}
      >
        <div className="text-left mb-4">
          <h2 className="text-3xl font-bold">Match Points Reports</h2>
        </div>

        <div className="row" style={{ alignItems: "stretch" }}>
          <div className="col-md-6 d-flex flex-column" style={{ minHeight: "640px" }}>
            <FormGroup>
              <Label className="fw-bold">Filter by Date:</Label>
              <DatePicker
                selected={filterDate}
                onChange={(date) => setFilterDate(date)}
                dateFormat="MM-dd-yyyy"
                placeholderText="Select Date"
                isClearable
                className="form-control form-control-sm"
                customInput={
                  <input
                    style={{
                      height: "38px",
                      lineHeight: "38px",
                      padding: "0 10px",
                      width: "100%",
                      fontSize: "15px",
                      border: "1px solid #ced4da",
                      borderRadius: "0.25rem",
                    }}
                  />
                }
              />
            </FormGroup>

            <div className="p-3 border rounded flex-grow-1 d-flex flex-column" style={{ overflowY: "auto" }}>
              <h6 className="text-primary text-center" style={{ fontSize: "25px" }}>
                Expenses
              </h6>
              <div className="flex-grow-1">
                {expenseLoading ? (
                  <div className="d-flex justify-content-center align-items-center" style={{ minHeight: "200px" }}>
                    <Spinner color="primary" />
                    <span className="ms-2">Loading expenses...</span>
                  </div>
                ) : (
                  <Table bordered size="sm" className="mb-1" style={{ fontSize: "16px" }}>
                    <thead>
                      <tr>
                        <th>Item</th>
                        <th>Value</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredExpenses.length === 0 ? (
                        <tr>
                          <td colSpan="2" className="text-center">
                            No matching records found
                          </td>
                        </tr>
                      ) : (
                        <>
                          {filteredExpenses.map((item, idx) => (
                            <tr key={item.id || idx}>
                              <td>{item.expenseType}</td>
                              <td>{item.amount}</td>
                            </tr>
                          ))}
                          <tr className="fw-bold">
                            <td>Total</td>
                            <td>{totalExpenses.toFixed(2)}</td>
                          </tr>
                        </>
                      )}
                    </tbody>
                  </Table>
                )}
              </div>
            </div>
          </div>

          <div className="col-md-6 d-flex flex-column gap-3 mt-4">
            <div className="d-flex justify-content-end mb-1">
              <Button color="primary" onClick={handleExport}>
                Export to Excel
              </Button>
            </div>

            <div className="p-3 border rounded">
              <h6 className="text-primary text-center" style={{ fontSize: "25px" }}>
                Net P/L
              </h6>
              {netPLLoading ? (
                <div className="d-flex justify-content-center align-items-center" style={{ minHeight: "150px" }}>
                  <Spinner color="primary" />
                  <span className="ms-2">Loading Net P/L...</span>
                </div>
              ) : (
                <Table bordered size="sm" className="mb-1" style={{ fontSize: "16px" }}>
                  <tbody>
                    <tr>
                      <td>Machine In</td>
                      <td>{machineIn.toFixed(2)}</td>
                    </tr>
                    <tr>
                      <td>Machine Out</td>
                      <td>{machineOut.toFixed(2)}</td>
                    </tr>
                    <tr>
                      <td>Total Expenses</td>
                      <td>{totalExpenses.toFixed(2)}</td>
                    </tr>
                    <tr className="fw-bold">
                      <td>Net P/L</td>
                      <td>{netPL.toFixed(2)}</td>
                    </tr>
                  </tbody>
                </Table>
              )}
            </div>

            <div className="p-3 border rounded">
              <div className="d-flex justify-content-between mb-2 text-primary">
                <h6 className="text-primary" style={{ fontSize: "25px" }}>
                  Bank
                </h6>
                <Button
                  color="primary"
                  className="px-4 py-2"
                  onClick={handleBankSave}
                  disabled={saveLoading || !canEdit}
                >
                  {saveLoading ? (
                    <>
                      <Spinner size="sm" className="me-2" />
                      Saving...
                    </>
                  ) : (
                    existingRecordId ? "Update" : "Save"
                  )}
                </Button>
              </div>
              {bankLoading ? (
                <div className="d-flex justify-content-center align-items-center" style={{ minHeight: "200px" }}>
                  <Spinner color="primary" />
                  <span className="ms-2">Loading bank data...</span>
                </div>
              ) : (
                <Table bordered size="sm" className="mb-1" style={{ fontSize: "20px" }}>
                  <tbody>
                    {bankData.map((item, index) => (
                      <tr key={index} className={item.isTotal ? "fw-bold" : ""}>
                        <td>{item.item}</td>
                        <td>
                          <Input
                            type="text"
                            value={item.value}
                            disabled={item.isTotal || !canEdit}
                            onChange={(e) => handleBankInputChange(index, e.target.value)}
                            style={{
                              fontSize: "16px",
                              padding: "6px 10px",
                              height: "36px",
                            }}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              )}
            </div>

            <div
              className="mt-3 p-3 border rounded fw-bold d-flex justify-content-between align-items-center text-primary"
              style={{ fontSize: "17px" }}
            >
              <span>Over/Short:</span>
              <span>{overShort.toFixed(2)}</span>
            </div>

            {lastUpdatedBy && (
              <div className="text-end mt-2 text-muted" style={{ fontSize: "14px" }}>
                Last updated by: <strong>{lastUpdatedBy}</strong>
              </div>
            )}
          </div>
        </div>
      </div>

      <Modal isOpen={showSuccessModal} toggle={() => setShowSuccessModal(false)}>
        <ModalHeader toggle={() => setShowSuccessModal(false)}>Success</ModalHeader>
        <ModalBody>
          Bank Report has been {existingRecordId ? "updated" : "saved"} successfully!
        </ModalBody>
      </Modal>
    </div>
  );
};

export default PointReportTable;