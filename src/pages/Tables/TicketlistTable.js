import React, { useState, useEffect } from "react";
import axios from "axios";
import { Card, CardBody, Table, Button, Spinner } from "reactstrap";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import "./Style.css";

const TicketlistTable = () => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [startDate, setStartDate] = useState(null);

    useEffect(() => {
        setLoading(true);
        axios.get(`${process.env.REACT_APP_BASE_URL}/machine`)
            .then(response => {
                setData(response.data);
                setLoading(false);
            })
            .catch(error => {
                console.error("Error fetching data:", error);
                setError("Failed to load data");
                setLoading(false);
            });
    }, []);

    const handleFilter = () => {
        console.log("Filtering data by date:", startDate);
    };

    return (
        <div className="flex justify-center bg-gray-50 min-h-screen">
      <div className="bg-white shadow-xl rounded-2xl p-5 w-full md:max-w-2xl mx-auto" style={{ marginTop: "120px", marginBottom: "80px" }}>
                <Card>
                    <CardBody>
                        {/* Heading */}
                        <h4 className="mb-3">Ticket Out List</h4>

                        {/* Date Filters & Actions */}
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
                                <Button color="primary" onClick={handleFilter}>GO</Button>
                            </div>
                            <Button color="primary">Export</Button>
                        </div>

                        {/* Loading Spinner */}
                        {loading && (
                            <div className="text-center p-2">
                                <Spinner color="primary" />
                                <p>Loading data...</p>
                            </div>
                        )}

                        {/* Error Message */}
                        {/* {error && <p className="text-danger text-center">{error}</p>} */}

                        {/* Table */}
                        <div className="table-responsive">
                            <Table className="table table-bordered table-striped text-center align-middle">
                                <thead className="table-light">
                                    <tr>
                                        <th>Particular</th>
                                        <th>Machine</th>
                                        <th>Paper</th>
                                        <th>Diff</th>
                                        <th>Percent</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {data.length === 0 && !loading ? (
                                        <tr>
                                            <td colSpan="5" className="text-center">
                                                No matching records found
                                            </td>
                                        </tr>
                                    ) : (
                                        data.map((item, idx) => (
                                            <tr key={idx}>
                                                <td>{item.particular}</td>
                                                <td>{item.machine}</td>
                                                <td>{item.paper}</td>
                                                <td>{item.diff}</td>
                                                <td>{item.percent}</td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </Table>
                        </div>

                        {/* Pagination */}
                        <div className="d-flex justify-content-between mt-3">
                            <span>Showing 1 to {data.length} of {data.length} entries</span>
                            <div>
                                <Button size="sm" color="light" disabled>
                                    First
                                </Button>
                                <Button size="sm" color="primary" className="ms-2">
                                    1
                                </Button>
                                <Button size="sm" color="light" className="ms-2" disabled>
                                    Last
                                </Button>
                            </div>
                        </div>
                    </CardBody>
                </Card>
            </div>
        </div>
    );
};

export default TicketlistTable;
