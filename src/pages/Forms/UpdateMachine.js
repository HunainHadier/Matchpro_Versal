


import React, { useState, useEffect } from "react"
import { Row, Col, Input, Label, Button, Modal, ModalHeader, ModalBody } from "reactstrap"
import Select from "react-select"
import { useAuth } from "store/auth"
import { useParams, useNavigate } from "react-router-dom"
import Switch from "react-switch"

const UpdateMachine = () => {
  const navigate = useNavigate()
  const BASE_URL = process.env.REACT_APP_BASE_URL;
  const { authorizationToken, clientId, locationId } = useAuth()
  const [machineList, setMachineList] = useState([]) // Initialize as an array
  const { id } = useParams()
  const [modal, setModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [machine, setMachine] = useState({
    id: "",
    name: "",
    description: "",
    isActive: true,
    amount: "",
    machineTypeId: "",
  })

  const handleReset = () => {
    setMachine({
      id: "",
      name: "",
      description: "",
      isActive: true,
      amount: "",
      machineTypeId: "",
    })
    navigate(-1);
  };

  const [textcount, setTextCount] = useState(0)
  const [textareabadge, setTextAreaBadge] = useState(false)
  const max_len = 225

  // Fetch Machine Types
  const getMachineTypeList = async () => {
    if (!authorizationToken || !clientId || !locationId) {
      console.error("Missing authorization credentials")
      return
    }
    try {
      const response = await fetch(`${BASE_URL}/GetMachineType/`, {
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
        console.log("Fetched Machine Types:", data)

        // Ensure the response is an array before setting state
        if (Array.isArray(data)) {
          setMachineList(data)
        } else {
          console.error("Expected an array but got:", data)
          setMachineList([]) // Prevent errors
        }
      } else {
        console.log("Error fetching machine types:", response)
      }
    } catch (error) {
      console.log("Fetch error:", error)
      setMachineList([]) // Prevent undefined issues
    }
  }

  // Fetch machine by ID
  const getMachineById = async (machineId) => {
    try {
      const response = await fetch(`${BASE_URL}/GetMachineById?machineId=${machineId}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: authorizationToken,
          clientId,
          locationId,
        },
      })
      if (!response.ok) throw new Error("Failed to fetch machine")
      const data = await response.json()
      setMachine(data)

      // Match machineType.name to get its id
      const matchedType = machineList.find(
        type => type.name === data.machineType
      )

      setMachine({
        id: data.id,
        name: data.name,
        description: data.description,
        amount: data.amount,
        machineTypeId: matchedType?.id || "", // match id set karo
        isActive: data.isActive, // set status as well
      })
    } catch (error) {
      console.error("Error fetching machine:", error)
    }
  }

  useEffect(() => {
    getMachineTypeList()
  }, [])

  useEffect(() => {
    if (id && machineList.length > 0) {
      getMachineById(id)  // now it can match
    }
  }, [id, machineList])

  // Handle input change
  const handleChange = e => {
    const { name, value } = e.target
    setMachine(prev => ({
      ...prev,
      [name]: value,
      id: id,
    }))
  }

  const updateMachine = async () => {
    try {
      const response = await fetch(`${BASE_URL}/UpdateMachine`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: authorizationToken,
        },
        body: JSON.stringify(machine),
      });

      if (!response.ok) {
        const errorData = await response.json();
        if (errorData.errorCode === "318000001" && errorData.errorMessage === "Unknown error.") {
          setErrorMessage("Machine already exists.");
          setShowErrorModal(true);
        } else {
          throw new Error("Failed to update machine");
        }
      } else {
        // Show success modal
        setShowSuccessModal(true);

        // Redirect after 2 seconds
        setTimeout(() => {
          navigate("/machine");
        }, 2000);
      }
    } catch (error) {
      console.error("Error updating machine:", error);
    }
  };


  // Handle form submit
  const handleSubmit = async e => {
    e.preventDefault()
    updateMachine()
  }

  // Handle machine type selection
  const handleRoleChange = selectedOption => {
    setMachine(prev => ({ ...prev, machineTypeId: selectedOption.value }))
  }

  // Handle switch change
  const handleSwitchChange = () => {
    setMachine(prev => ({ ...prev, isActive: !machine.isActive }))
  }

  // Map machine list to options for select
  const machineTypeOptions = machineList.map(machineType => ({
    value: machineType.id, // Store the id
    label: machineType.name, // Display the name
  }))

  return (
    <div className="d-flex justify-content-center bg-gray-50 min-h-screen">
      <div className="bg-white shadow-lg rounded-3 p-4 w-100" style={{ maxWidth: "1000px", marginTop: "110px", marginBottom: "80px" }}>
        <h2 className="text-2xl font-bold text-gray-800 mb-3"> Update Machine Details  </h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          <Row>
            <Col lg="12">
              <div className="mb-4">
                <Label>Machine Type</Label>
                <Select
                  name="machineTypeId"
                  value={machineTypeOptions.find(option => option.value === machine.machineTypeId)}
                  onChange={handleRoleChange}
                  options={machineTypeOptions}
                  required
                />
              </div>
            </Col>
            <Col lg="12">
              <div className="mb-4">
                <Label>Machine Number</Label>
                <Input type="number" name="name" value={machine.name} onChange={handleChange} placeholder="Machine Name" required />
              </div>
            </Col>
            <Col lg="12">
              <div className="mb-4">
                <Label>Machine Description</Label>
                <Input type="text" name="description" placeholder="Enter machine description" onChange={handleChange} value={machine.description} required />
              </div>
            </Col>
            <Col lg="12">
              <div className="mb-4 flex items-center">
                <h5 className="font-size-14 mb-3 mr-3">IsActive</h5>
                <Switch onChange={handleSwitchChange} checked={machine.isActive} onColor="#0059a0" />
              </div>
            </Col>
          </Row>

          <div className="d-flex justify-content-start pt-4">
            <Button type="submit" color="primary" className="me-2">
              Update
            </Button>
            <Button type="button" color="secondary" onClick={handleReset}>
              Cancel
            </Button>
          </div>

        </form>
      </div>

      {/* Success Confirmation Modal */}
      <Modal isOpen={showSuccessModal} toggle={() => setShowSuccessModal(false)}>
        <ModalHeader toggle={() => setShowSuccessModal(false)}>Success</ModalHeader>
        <ModalBody>
          Machine has been updated successfully.
        </ModalBody>
      </Modal>


      <Modal isOpen={showErrorModal} toggle={() => setShowErrorModal(false)}>
        <ModalHeader toggle={() => setShowErrorModal(false)}>
          Error
        </ModalHeader>
        <ModalBody>{errorMessage}</ModalBody>
      </Modal>

    </div>
  )
}

export default UpdateMachine;
