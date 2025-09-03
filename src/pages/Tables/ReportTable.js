import React, { useState, useEffect } from "react";
import axios from "axios";
import { Card, CardBody, Table, Button, Spinner } from "reactstrap";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import "./Style.css";

const ReportTable = () => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);

    // Function to fetch data from the API
    const fetchData = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await axios.get("https://your-api-endpoint.com/get-data");
            setData(response.data);
        } catch (err) {
            setError("Failed to fetch data. Please try again.");
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchData();
    }, []);

    // Function to filter data based on selected date range
    const handleFilter = () => {
        if (!startDate || !endDate) return;
        setLoading(true);
        axios
            .post("https://your-api-endpoint.com/filter-data", {
                startDate: startDate.toISOString().split("T")[0],
                endDate: endDate.toISOString().split("T")[0],
            })
            .then((response) => {
                setData(response.data);
            })
            .catch(() => {
                setError("Error filtering data. Please try again.");
            })
            .finally(() => {
                setLoading(false);
            });
    };

    return (
        <div className="flex justify-center bg-gray-50 min-h-screen">
      <div className="bg-white shadow-xl rounded-2xl p-5 w-full md:max-w-2xl mx-auto" style={{ marginTop: "120px", marginBottom: "80px" }}>
                <Card>
                    <CardBody>
                        <h4 className="mb-3">P&L Reports</h4>
                        <div className="d-flex justify-content-between gap-2 mb-3">
                            <div className="d-flex gap-2 align-items-center">
                                <DatePicker
                                    selected={startDate}
                                    onChange={(date) => setStartDate(date)}
                                    dateFormat="yyyy-MM-dd"
                                    placeholderText="YYYY-MM-DD"
                                    className="custom-datepicker"
                                    wrapperClassName="custom-datepicker-wrapper"
                                />
                                <DatePicker
                                    selected={endDate}
                                    onChange={(date) => setEndDate(date)}
                                    dateFormat="yyyy-MM-dd"
                                    placeholderText="YYYY-MM-DD"
                                    className="custom-datepicker"
                                    wrapperClassName="custom-datepicker-wrapper"
                                />
                               <Button color="primary" onClick={handleFilter}>GO</Button>
                            </div>
                            <Button color="primary">Export</Button>
                        </div>

                        <div className="table-responsive">
                            {loading ? (
                                <div className="text-center my-4">
                                    <Spinner color="primary" />
                                </div>
                            ) : (
                                <Table bordered className="text-center">
                                    <thead className="table-primary">
                                        <tr>
                                            <th>Machine</th>
                                            <th>Paper</th>
                                            <th>Diff</th>
                                            <th>Percent</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {data.length > 0 ? (
                                            data.map((row, index) => (
                                                <tr key={index}>
                                                    <td>{row.machine}</td>
                                                    <td>{row.paper}</td>
                                                    <td>{row.diff}</td>
                                                    <td>{row.percent}</td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="4">No data available</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </Table>
                            )}
                        </div>

                        <div className="d-flex justify-content-between mt-3">
                            <span>Showing 1 to {data.length} of {data.length} entries</span>
                            <div>
                                <Button size="sm" color="light" disabled>First</Button>
                                <Button size="sm" color="primary" className="ms-2">1</Button>
                                <Button size="sm" color="light" className="ms-2" disabled>Last</Button>
                            </div>
                        </div>
                    </CardBody>
                </Card>
            </div>
        </div>
    );
};

export default ReportTable;
