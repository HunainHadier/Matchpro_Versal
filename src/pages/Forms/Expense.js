import React, { useState, useEffect } from "react";
import { Row, Col, Input, Label, Button } from "reactstrap";
import { useParams } from "react-router-dom";
import { useAuth } from "../../store/auth";

const Expense = () => {
  const [expenseType, setExpenseType] = useState({
    name: "",
  });
  const handleReset = () => {
    setExpenseType({
      name: "",
    })
  };
  const { authorizationToken, clientId, locationId, userId } = useAuth();
  console.log(userId);
  const { id } = useParams(); // To get the 'id' from the URL params
  const BASE_URL = process.env.REACT_APP_BASE_URL;

  // Fetch expense type for editing (if ID is available)
  useEffect(() => {
    if (id) {
      fetchExpenseType(id);
    }
  }, [id]);

  const fetchExpenseType = async (id) => {
    try {
      const response = await fetch(`${BASE_URL}/GetExpenseType/${id}`, {
        method: "GET",
        headers: {
          Authorization: authorizationToken,
          clientId,
          locationId, z
        },
      });
      if (response.ok) {
        const data = await response.json();
        setExpenseType({ name: data.name });
      } else {
        console.log("Error fetching expense type", response);
      }
    } catch (error) {
      console.log("Error:", error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setExpenseType((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const saveExpenseType = async () => {
    try {
      const response = await fetch(`${BASE_URL}/SaveExpenseType`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: authorizationToken,
          clientId,
          locationId,
          userId,
        },
        body: JSON.stringify({
          name: expenseType.name,
          clientId,
          locationId,
          userId,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        alert("Expense Type saved successfully");
      } else {
        const errorData = await response.json();
        console.log("Error saving expense type", errorData);
        alert(errorData.errors.name || "Error saving expense type");
      }
    } catch (error) {
      console.log("Error:", error);
    }
  };

  const updateExpenseType = async () => {
    try {
      const response = await fetch(`${BASE_URL}/UpdateExpenseType/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: authorizationToken,
          clientId,
          locationId,
          userId,
        },
        body: JSON.stringify({
          name: expenseType.name,
          clientId,
          locationId,
          userId,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        alert("Expense Type updated successfully");
      } else {
        const errorData = await response.json();
        console.log("Error updating expense type", errorData);
        alert(errorData.errors.name || "Error updating expense type");
      }
    } catch (error) {
      console.log("Error:", error);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (id) {
      updateExpenseType();
    } else {
      saveExpenseType();
    }
  };

  return (
    <div className="d-flex justify-content-center bg-gray-50 min-h-screen">
      <div className="bg-white shadow-lg rounded-3 p-4 w-100" style={{ maxWidth: "1000px", marginTop: "110px", marginBottom: "80px" }}>
        <h2 className="text-2xl font-semibold text-start mb-3"> {id ? "Edit Expense Type" : "Add Expense Type"} </h2>
        <form onSubmit={handleSubmit} className="space-y-6">

          <Row>
            <Col lg="12">
              <div className="mb-4">
                <Label>Expense Types</Label>
                <Input type="text" name="name" onChange={handleChange} value={expenseType.name} placeholder="Enter Expense Type" required />
              </div>
            </Col>
          </Row>

          <div className="flex justify-end gap-4 pt-4">
            <Button type="submit" color="primary">  {id ? "Update" : "Save"}  </Button>{" "}
            <Button type="button" color="secondary" onClick={handleReset}> Cancel </Button>
          </div>

        </form>
      </div>
    </div>
  );
};

export default Expense;
