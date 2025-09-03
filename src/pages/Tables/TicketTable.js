import React, { useState, useEffect } from "react";
import axios from "axios";
import { Card, CardBody, Table, Button, Label, Input } from "reactstrap";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import "./Style.css";

const TicketTable = () => {
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);

  const data = [
    { machine: 1, total: "130 (Ticket out) | 0 (Bonus) | 0 (Promotion)" },
    { machine: 3, total: "80 (Ticket out) | 0 (Bonus) | 0 (Promotion)" },
    { machine: 5, total: "600 (Ticket out) | 0 (Bonus) | 0 (Promotion)" },
    { machine: 6, total: "200 (Ticket out) | 0 (Bonus) | 0 (Promotion)" },
    { machine: 7, total: "80 (Ticket out) | 0 (Bonus) | 0 (Promotion)" },
    { machine: 11, total: "170 (Ticket out) | 0 (Bonus) | 0 (Promotion)" },
    { machine: 16, total: "460 (Ticket out) | 0 (Bonus) | 0 (Promotion)" },
    { machine: 26, total: "60 (Ticket out) | 0 (Bonus) | 0 (Promotion)" },
    { machine: 30, total: "105 (Ticket out) | 0 (Bonus) | 0 (Promotion)" },
  ];

  // Function to handle filter action
  const handleFilter = () => {
    console.log("Filtering data...");
    // Add filter logic here (e.g., API request with date range)
  };

  return (
    <div className="flex justify-center bg-gray-50 min-h-screen">
      <div className="bg-white shadow-xl rounded-2xl p-5 w-full md:max-w-2xl mx-auto" style={{ marginTop: "120px", marginBottom: "80px" }}>
        <Card>
          <CardBody>
            {/* Heading */}
            <h4 className="mb-3 text-left">Ticket Report</h4>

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
                <DatePicker
                  selected={endDate}
                  onChange={(date) => setEndDate(date)}
                  dateFormat="yyyy-MM-dd"
                  placeholderText="YYYY-MM-DD"
                  className="custom-datepicker"
                  wrapperClassName="custom-datepicker-wrapper"
                />
                {/* User Selection */}
                <div>
                  <Input type="select" id="userSelect" className="w-auto">
                   <Label for="userSelect">All Users</Label> 
                    <option>User 1</option>
                    <option>User 2</option>
                    <option>User 3</option>
                  </Input>
                </div>

                {/* Filter Button */}
                <Button color="primary" onClick={handleFilter}>GO</Button>
              </div>

              {/* Export Button */}
              <Button color="primary">Export</Button>
            </div>

            {/* Table */}
            <div className="table-responsive">
              <Table bordered>
                <thead>
                  <tr>
                    <th>Machine Number</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {data.map((row, index) => (
                    <tr key={index}>
                      <td>{row.machine}</td>
                      <td>{row.total}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
};

export default TicketTable;
