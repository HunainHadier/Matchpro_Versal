import React, { useState, useEffect } from "react"
import {
  Row, Col, Input, Label, Button, Modal,
  ModalHeader,
  ModalBody,
} from "reactstrap"
import Select from "react-select"
import { useAuth } from "store/auth"
import { useParams, useNavigate } from "react-router-dom"

const UpdateExpense = () => {
  const [expenseTypes, setExpenseTypes] = useState([])
  const [modal, setModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const { authorizationToken, clientId, locationId } = useAuth()
  const BASE_URL = process.env.REACT_APP_BASE_URL;
  const { id } = useParams()
  const navigate = useNavigate()

  const [expense, setExpense] = useState({
    id: id,
    amount: "",
    comment: "",
    expenseTypeId: "",
    date: "",
  })


  const handleReset = () => {
    setExpense({
      id: id,
      amount: "",
      comment: "",
      expenseTypeId: "",
      date: "",
    })
    navigate(-1)
  };


  const getExpenseType = async () => {
    if (!authorizationToken || !clientId || !locationId) {
      console.error("Missing authorization credentials")
      return
    }

    try {
      const response = await fetch(`${BASE_URL}/GetExpenseType`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: authorizationToken,
          clientId,
          locationId,
        },
      })

      if (response.ok) {
        const data = await response.json()
        console.log("Fetched Expense Types:", data)
        setExpenseTypes(data)
      } else {
        console.log("Error fetching expense types:", response)
      }
    } catch (error) {
      console.log("Fetch error:", error)
    }
  }

  const expenseOptions =
    expenseTypes &&
    expenseTypes.map(expense => ({
      value: expense.id || "",
      label: expense.name || "",
    }))

  const handleChange = e => {
    const { name, value } = e.target
    setExpense(prev => ({ ...prev, [name]: value }))
  }

  const handleSelectChange = selectedOption => {
    setExpense(prev => ({ ...prev, expenseTypeId: selectedOption.value }))
  }

  // Fetch expense details by ID
  // const getExpenseById = async id => {
  //   try {
  //     const response = await fetch(`${BASE_URL}/GetExpenseById?expenseId=${id}`, {
  //       method: "GET",
  //       headers: {
  //         "Content-Type": "application/json",
  //         Authorization: authorizationToken,
  //         clientId,
  //         locationId,
  //       },
  //     })
  //     if (!response.ok) throw new Error("Failed to fetch expense")
  //     const data = await response.json()
  //     setExpense(data)
  //   } catch (error) {
  //     console.error("Error fetching expense:", error)
  //   }
  // }

  const getExpenseById = async id => {
    try {
      const response = await fetch(`${BASE_URL}/GetExpenseById?expenseId=${id}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: authorizationToken,
          clientId,
          locationId,
        },
      })

      if (!response.ok) throw new Error("Failed to fetch expense")
      const data = await response.json()

      // Match expenseType.name to get its id
      const matchedType = expenseTypes.find(
        type => type.name === data.expenseType
      )

      setExpense({
        id: data.id,
        amount: data.amount,
        comment: data.comment,
        expenseTypeId: matchedType?.id || "", // match id set karo
        date: "", // add if needed
      })
    } catch (error) {
      console.error("Error fetching expense:", error)
    }
  }


  const updateExpense = async () => {
    try {
      const response = await fetch(`${BASE_URL}/UpdateExpense`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: authorizationToken,
        },
        body: JSON.stringify(expense),
      })

      if (response.ok) {
        setShowSuccessModal(true);

        // Redirect after 2 seconds
        setTimeout(() => {
          navigate('/expense');
        }, 2000);

      } else {
        console.error("Error updating expense:", response)
      }
    } catch (error) {
      console.error("Update error:", error)
    }
  }

  // Handle form submit
  const handleSubmit = async e => {
    e.preventDefault()
    updateExpense()
  }

  useEffect(() => {
    const loadData = async () => {
      await getExpenseType()        // wait until expenseTypes load
    }

    loadData()
  }, [])

  useEffect(() => {
    if (id && expenseTypes.length > 0) {
      getExpenseById(id)           // ab ye match kar sakta ha
    }
  }, [id, expenseTypes])

  return (
    <div className="d-flex justify-content-center bg-gray-50 min-h-screen">
      <div className="bg-white shadow-lg rounded-3 p-4 w-100" style={{ maxWidth: "1000px", marginTop: "110px", marginBottom: "80px" }}>
        <h2 className="text-2xl font-bold text-gray-800 mb-3">  Update Expense Details  </h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          <Row>
            <Col lg="12">
              <div className="mb-4">
                <Label>Expense Types</Label>
                <select
                  name="expenseTypeId"
                  onChange={handleChange}
                  value={expense.expenseTypeId || ""}
                  required
                  className="form-select"
                >
                  <option value="">Select expense type</option>
                  {expenseTypes.map(option => (
                    <option key={option.id} value={option.id}>
                      {option.name}
                    </option>
                  ))}
                </select>

              </div>
            </Col>
            <Col lg="12">
              <div className="mb-4">
                <Label>Amount</Label>
                <Input type="number" name="amount" placeholder="Enter Amount" onChange={handleChange} value={expense.amount} required />
              </div>
              <div className="mb-4">
                <Label>Comments</Label>
                <Input type="textarea" name="comment" placeholder="Type your comments here" onChange={handleChange} maxLength="225" rows="3" value={expense.comment} />
              </div>
            </Col>
          </Row>
          <div className="d-flex justify-content-start pt-4">
            <Button
              type="submit"
              color="primary"
              className="me-2"
            >
              Update
            </Button>
            <Button
              type="button"
              color="secondary"
              onClick={handleReset}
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
          Expense has been updated successfully.
        </ModalBody>

      </Modal>
    </div>
  )
}

export default UpdateExpense
