import React, { useState, useEffect } from "react";
import axios from "axios";
import { Card, CardBody, Table, Button, Spinner } from "reactstrap";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import "./Style.css";


const EmployeeTable = () => {

    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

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

    // Fetch data when the component loads
    useEffect(() => {
        fetchData();
    }, []);

    // Function to filter data based on selected date range
    const handleFilter = () => {
        if (!startDate || !endDate) return;
        setLoading(true);
        axios
            .post("https://your-api-endpoint.com/filter-data", {
                startDate,
                endDate,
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

    return loading ? (
        <div className="d-flex justify-content-center align-items-center" style={{ height: "80vh" }}>
            <Loader />
        </div>
    ) : (
        <div className="d-flex justify-content-center bg-gray-50 min-h-screen">
            <div className="bg-white shadow-lg rounded-3 p-4 w-100" style={{ maxWidth: "1200px", marginTop: "110px", marginBottom: "80px", paddingLeft: "110px", paddingRight: "110px" }}>
                <Card>
                    <CardBody>
                        {/* Heading */}
                        <h4 className="mb-3">Employee Shift Summary</h4>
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
                        {/* Error Message */}
                        {/* {error && <p className="text-danger">{error}</p>} */}

                        {/* Table Data */}
                        <div className="table-responsive">
                            {loading ? (
                                <div className="text-center my-4">
                                    <Spinner color="primary" />
                                </div>
                            ) : (
                                <Table bordered className="text-center">
                                    <thead className="table-primary">
                                        <tr>
                                            <th>Description</th>
                                            <th>Starting Balance</th>
                                            <th>Transaction</th>
                                            <th>Key</th>
                                            <th>Time</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {data.length > 0 ? (
                                            data.map((row, index) => (
                                                <tr key={index}>
                                                    <td>{row.description}</td>
                                                    <td>{row.startingbalance}</td>
                                                    <td>{row.transaction}</td>
                                                    <td>{row.key}</td>
                                                    <td>{row.time}</td>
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

                        {/* Pagination (Static for now) */}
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

export default EmployeeTable;
