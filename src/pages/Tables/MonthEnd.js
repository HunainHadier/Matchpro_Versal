import React, { useState, useEffect } from "react";
import {
    Card, CardBody, Table, Button, Spinner, Input, FormGroup, Label, Modal, ModalHeader, ModalBody,
} from "reactstrap";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { useAuth } from "store/auth";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

const MonthEnd = () => {
    const [allData, setAllData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedMonth, setSelectedMonth] = useState(new Date());
    const [recordMeta, setRecordMeta] = useState({ name: '', date: '' });
    const [showSuccessModal, setShowSuccessModal] = useState(false);

    const [reportData, setReportData] = useState({
        grossProfit: '', rent: '', leasePay: '', softPay: '', lightBill: '', misc: ''
    });

    const [recordExists, setRecordExists] = useState(false);
    const [recordId, setRecordId] = useState(null);

    const BASE_URL = process.env.REACT_APP_BASE_URL;
    const { authorizationToken, clientId, locationId, user } = useAuth();

    const getMonthDisplay = (date) => {
        if (!(date instanceof Date) || isNaN(date)) return "Invalid Date";
        return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    };

    const formatDateTime = (isoDateString) => {
        const date = new Date(isoDateString);
        return isNaN(date)
            ? "Invalid date"
            : date.toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
    };

    const canEdit = () => {
        const editableRoles = ['Owner', 'Manager', 'Admin'];
        const currentMonth = new Date();
        const isCurrentMonth =
            selectedMonth.getMonth() === currentMonth.getMonth() &&
            selectedMonth.getFullYear() === currentMonth.getFullYear();

        if (editableRoles.includes(user?.role)) {
            return true;
        }

        if (user?.role === 'Employee' && isCurrentMonth) {
            return true;
        }

        return false;
    };

    useEffect(() => {
        getMonthEnd();
    }, [selectedMonth]);

    const getMonthEnd = async () => {
        setLoading(true);
        try {
            const response = await fetch(`${BASE_URL}/Report/GetMonthEndReport`, {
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

                const monthKey = selectedMonth.toISOString().slice(0, 7);
                const monthData = result.find(r => r.month === monthKey);

                if (monthData) {
                    setRecordExists(true);
                    setRecordId(monthData.id);
                    setReportData({
                        grossProfit: monthData.grossProfit?.toString() || '',
                        rent: monthData.rent?.toString() || '',
                        leasePay: monthData.leasePay?.toString() || '',
                        softPay: monthData.softPay?.toString() || '',
                        lightBill: monthData.lightBill?.toString() || '',
                        misc: monthData.misc?.toString() || '',
                        month: monthData.month
                    });
                    setRecordMeta({
                        name: monthData.updatedBy || '',
                        date: monthData.createdDate || ''
                    });
                } else {
                    setRecordExists(false);
                    setRecordId(null);
                    setReportData({
                        grossProfit: '', rent: '', leasePay: '', softPay: '', lightBill: '', misc: '',
                        month: monthKey
                    });
                    setRecordMeta({ name: '', date: '' });
                }
            } else {
                console.error("Failed to fetch report:", await response.text());
            }
        } catch (error) {
            console.error("Error fetching report:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleFieldChange = (field, value) => {
        setReportData(prev => ({ ...prev, [field]: value }));
    };

    const calculateNetProfit = () => {
        const grossProfit = parseFloat(reportData.grossProfit) || 0;
        const totalExpenses =
            (parseFloat(reportData.rent) || 0) +
            (parseFloat(reportData.leasePay) || 0) +
            (parseFloat(reportData.softPay) || 0) +
            (parseFloat(reportData.lightBill) || 0) +
            (parseFloat(reportData.misc) || 0);
        return grossProfit - totalExpenses;
    };

    const handleSave = async () => {
        if (!String(reportData.grossProfit).trim()) {
            alert("Please enter Gross Profit value.");
            return;
        }

        const payload = {
            id: recordId,
            month: selectedMonth.toISOString().slice(0, 7),
            monthDisplay: getMonthDisplay(selectedMonth),
            grossProfit: parseFloat(reportData.grossProfit) || 0,
            rent: parseFloat(reportData.rent) || 0,
            leasePay: parseFloat(reportData.leasePay) || 0,
            softPay: parseFloat(reportData.softPay) || 0,
            lightBill: parseFloat(reportData.lightBill) || 0,
            misc: parseFloat(reportData.misc) || 0,
            netProfit: calculateNetProfit(),
            updatedBy: user?.name || "system",
            updatedDate: new Date().toISOString()
        };

        const url = recordExists
            ? `${BASE_URL}/Report/UpdateMonthEndReport`
            : `${BASE_URL}/Report/SaveMonthEndReport`;

        const method = recordExists ? "PUT" : "POST";

        try {
            const response = await fetch(url, {
                method,
                headers: {
                    "Content-Type": "application/json",
                    Authorization: authorizationToken,
                    clientId,
                    locationId,
                },
                body: JSON.stringify([payload]),
            });

            if (response.ok) {
                setShowSuccessModal(true);
                getMonthEnd();
            } else {
                const errorData = await response.json();
                console.error("Error response:", errorData);
                alert(`Failed to ${recordExists ? 'update' : 'save'} report.`);
            }
        } catch (error) {
            console.error("Save error:", error);
            alert("An error occurred while saving.");
        }
    };

    const exportToExcel = () => {
        const dataToExport = [
            { Item: "Gross Profit", Value: parseFloat(reportData.grossProfit) || 0 },
            { Item: "Rent", Value: parseFloat(reportData.rent) || 0 },
            { Item: "Lease Pay", Value: parseFloat(reportData.leasePay) || 0 },
            { Item: "Soft Pay", Value: parseFloat(reportData.softPay) || 0 },
            { Item: "Light Bill", Value: parseFloat(reportData.lightBill) || 0 },
            { Item: "Miscellaneous", Value: parseFloat(reportData.misc) || 0 },
            { Item: "Net Profit", Value: calculateNetProfit().toFixed(2) }
        ];

        const worksheet = XLSX.utils.json_to_sheet(dataToExport);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "MonthEndReport");

        const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
        const data = new Blob([excelBuffer], { type: "application/octet-stream" });
        saveAs(data, `MonthEndReport_${getMonthDisplay(selectedMonth).replace(' ', '_')}.xlsx`);
    };

    const reportFields = [
        { key: 'grossProfit', label: 'Gross Profit' },
        { key: 'rent', label: 'Rent' },
        { key: 'leasePay', label: 'Lease Pay' },
        { key: 'softPay', label: 'Soft Pay' },
        { key: 'lightBill', label: 'Light Bill' },
        { key: 'misc', label: 'Misc' }
    ];

    return (
        <div className="flex justify-center bg-gray-50 min-h-screen">
            <div className="bg-white shadow-xl rounded-2xl p-5 w-full md:max-w-7xl mx-auto" style={{ maxWidth: "1100px", marginTop: "110px", marginBottom: "80px" }}>
                <Card>
                    <CardBody>
                        <div className="text-left mb-4">
                            <h2 className="text-3xl font-bold">Month End Report</h2>
                        </div>

                        <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
                            <FormGroup>
                                <Label for="monthFilter">Select Month:</Label>
                                <DatePicker
                                    id="monthFilter"
                                    selected={selectedMonth}
                                    onChange={(date) => setSelectedMonth(date)}
                                    dateFormat="MM/yyyy"
                                    showMonthYearPicker
                                    className="form-control"
                                    placeholderText="Select Month"
                                />
                            </FormGroup>
                            <Button color="primary" onClick={exportToExcel}>Export to Excel</Button>
                        </div>

                        <div className="text-center mb-4">
                            <h2 className="text-3xl font-bold text-primary">{getMonthDisplay(selectedMonth)}</h2>
                        </div>

                        {loading ? (
                            <div className="text-center p-4">
                                <Spinner color="primary" />
                                <p className="mt-2">Loading data...</p>
                            </div>
                        ) : (
                            <>
                                <div className="table-responsive">
                                    <Table className="table table-bordered table-striped text-center align-middle">
                                        <thead className="table-light">
                                            <tr>
                                                <th style={{ width: '50%' }}>Item</th>
                                                <th style={{ width: '50%' }}>Value</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {reportFields.map((field) => (
                                                <tr key={field.key}>
                                                    <td className="text-left font-semibold">{field.label}</td>
                                                    <td>
                                                        <Input
                                                            type="number"
                                                            step="0.01"
                                                            value={reportData[field.key]}
                                                            onChange={(e) => handleFieldChange(field.key, e.target.value)}
                                                            placeholder="0.00"
                                                            className="text-right"
                                                            disabled={!canEdit()}
                                                            style={{
                                                                fontSize: "16px",

                                                                height: "36px",
                                                            }}
                                                        />
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                        <tfoot className="table-dark">
                                            <tr>
                                                <th className="text-left">Net Profit</th>
                                                <th className="text-right">
                                                    <strong>{calculateNetProfit().toFixed(2)}</strong>
                                                </th>
                                            </tr>
                                        </tfoot>
                                    </Table>
                                </div>

                                <div className="d-flex justify-content-between align-items-center mt-4 flex-wrap gap-3">
                                    {canEdit() && (
                                        <Button
                                            color="primary"
                                            onClick={handleSave}
                                            disabled={!String(reportData.grossProfit).trim()}
                                        >
                                            {recordExists ? 'Update Report' : 'Save Report'}
                                        </Button>
                                    )}
                                    <div className="text-muted">
                                        <small>
                                            <strong>Updated By:</strong> {recordMeta.name || '—'}
                                        </small>
                                    </div>
                                </div>
                            </>
                        )}
                    </CardBody>
                </Card>
            </div>
            <Modal isOpen={showSuccessModal} toggle={() => setShowSuccessModal(false)}>
                <ModalHeader toggle={() => setShowSuccessModal(false)}>Success</ModalHeader>
                <ModalBody>
                    Month End Report {recordExists ? 'Updated' : 'Added'} Successfully.
                </ModalBody>
            </Modal>
        </div>
    );
};

export default MonthEnd;
