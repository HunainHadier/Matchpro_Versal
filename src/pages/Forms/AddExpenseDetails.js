import React, { useState, useEffect } from "react"
import { Row, Col, Input, Label, Button, Modal, ModalHeader, ModalBody } from "reactstrap"
import Select from "react-select"
import { useAuth } from "store/auth"
import { useNavigate } from "react-router-dom"

const AddExpenseDetails = () => {
  const navigate = useNavigate()
  const { authorizationToken, clientId, locationId, userId } = useAuth()
  const [modal, setModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [expenseList, setExpenseList] = useState([])
  const BASE_URL = process.env.REACT_APP_BASE_URL;
  const [expense, setExpense] = useState({
    expenseTypeId: "",
    amount: "",
    comment: ""
  })

  const getExpenseType = async () => {
    if (!authorizationToken || !clientId || !locationId) {
      console.error("Missing authorization credentials")
      return
    }
    try {
      const response = await fetch(`${BASE_URL}/GetExpenseType`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: authorizationToken,
            clientId,
            locationId,
            userId,
          },
        })

      if (response.ok) {
        const data = await response.json()
        console.log("Fetched Expense Types:", data)
        setExpenseList(data)
      } else {
        console.log("Error fetching Expense types:", response)
      }
    } catch (error) {
      console.log("Fetch error:", error)
    }
  }

  const expenseOptions =
    expenseList &&
    expenseList.map(expense => ({
      value: expense.id || "",
      label: expense.name || "",
    }))

  useEffect(() => {
    getExpenseType()
  }, [])

  const handleChange = e => {
    const { name, value } = e.target
    setExpense(prev => ({
      ...prev,
      [name]: value,
    }))
    console.log(expense)
  }

  const saveExpense = async () => {
    if (!authorizationToken || !clientId || !locationId) {
      console.error("Missing authorization credentials")
      return
    }
    try {
      const response = await fetch(`${BASE_URL}/saveExpense`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: authorizationToken,
          clientId,
          locationId,
          userId,
        },
        body: JSON.stringify(expense),
      })

      if (response.ok) {
        const data = await response.json()
        console.log("expense saved successfully:", data)
        setShowSuccessModal(true);

        // Redirect after 2 seconds
        setTimeout(() => {
          navigate('/expense');
        }, 2000);

      } else {
        console.log("Error saving expense:", response)
      }
    } catch (error) {
      console.log("Save error:", error)
    }
  }
  const handleSubmit = async e => {
    e.preventDefault()
    saveExpense()
  }
  const handleRoleChange = selectedOption => {
    setExpense(prev => ({ ...prev, expenseTypeId: selectedOption.value }))
    console.log("Expense :", expense)
  }

  const handleCancel = () => {
    navigate(-1);
  };

  return (
    <div className="d-flex justify-content-center bg-gray-50 min-h-screen">
      <div className="bg-white shadow-lg rounded-3 p-4 w-100" style={{ maxWidth: "1000px", marginTop: "110px", marginBottom: "80px" }}>
        <h2 className="text-2xl font-semibold text-start mb-3">Add New Expense Details</h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Row>
            <Col lg="12">
              <div className="mb-4">
                <Label> Select Expense Type </Label>
                <Select value={expenseOptions.find(option => option.value === expense.expenseTypeId) || null}
                  onChange={handleRoleChange} options={expenseOptions} classNamePrefix="select1-selection" placeholder="Select expense type" required />
              </div>
            </Col>

            <Col lg="12">
              <div className="mb-4">
                <Label> Amount </Label>
                <Input type="number" name="amount" onChange={handleChange} value={expense.amount} required />
              </div>
            </Col>

            <Col lg="12">
              <div className="mb-4">
                <Label>Comment</Label>
                <Input type="textarea" name="comment" onChange={handleChange} value={expense.comment} />
              </div>
            </Col>
          </Row>
<div className="d-flex justify-content-start pt-4">
  <Button 
    type="submit" 
    color="primary" 
    className="me-2"
  >
    Submit
  </Button>
  <Button 
    type="button" 
    color="secondary" 
    onClick={handleCancel}
  >
    Cancel
  </Button>
</div>

        </form>
      </div>
      {/* Success Confirmation Modal */}
      <Modal isOpen={showSuccessModal} toggle={() => setShowSuccessModal(false)}>
        <ModalHeader toggle={() => setShowSuccessModal(false)}>Success</ModalHeader>
        <ModalBody>
          Expense has been Add successfully.
        </ModalBody>

      </Modal>
    </div>
  )
}

export default AddExpenseDetails