import React, { useState, useEffect } from "react"
import {
  Row,
  Col,
  Input,
  Label,
  Button,
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
} from "reactstrap"
import Select from "react-select"
import Switch from "react-switch"
import { useAuth } from "store/auth"
import { useNavigate } from "react-router-dom"

const AddMachineDetails = () => {
  const { authorizationToken, clientId, locationId, userId } = useAuth()
  const [selectedMachine, setSelectedMachine] = useState(null)
  const [machineList, setMachineList] = useState([])
  const [modal, setModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const navigate = useNavigate()
  const BASE_URL = process.env.REACT_APP_BASE_URL

  const [machine, setMachine] = useState({
    name: "",
    description: "",
    machineTypeId: "",
    isActive: true,
  })

  const handleReset = () => {
    // State reset karo
    setMachine({
      name: "",
      description: "",
      machineTypeId: "",
      isActive: true,
    });

    // 2 seconds baad navigate karo
    
      navigate("/machine");
   
  };



  const [showErrorModal, setShowErrorModal] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")

  const getMachineType = async () => {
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
        setMachineList(data)
      } else {
        console.log("Error fetching machine types:", response)
      }
    } catch (error) {
      console.log("Fetch error:", error)
    }
  }

  const roleOptions =
    machineList &&
    machineList.map(machine => ({
      value: machine.id || "",
      label: machine.name || "",
    }))

  useEffect(() => {
    getMachineType()
  }, [])

  const handleChange = e => {
    const { name, value } = e.target
    setMachine(prev => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSwitchChange = () => {
    setMachine(prev => ({
      ...prev,
      isActive: !machine.isActive,
    }))
  }

  const handleRoleChange = selectedOption => {
    setMachine(prev => ({ ...prev, machineTypeId: selectedOption.value }))
  }

  const saveMachine = async () => {
    if (!authorizationToken || !clientId || !locationId || !userId) {
      console.error("Missing authorization credentials")
      return
    }
    try {
      const response = await fetch(`${BASE_URL}/SaveMachine/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: authorizationToken,
          clientId,
          locationId,
          userId,
        },
        body: JSON.stringify(machine),
      })

      const data = await response.json()

      if (response.ok) {
        console.log("Machine saved successfully:", data)
        setShowSuccessModal(true);

        // Redirect after 2 seconds
        setTimeout(() => {
          navigate("/machine");
        }, 2000);

      } else {
        if (data?.errorMessage) {
          setErrorMessage(data.errorMessage)
          setShowErrorModal(true)
        } else {
          console.log("Error saving machine:", data)
        }
      }
    } catch (error) {
      console.log("Save error:", error)
    }
  }

  const handleSubmit = async e => {
    e.preventDefault()
    saveMachine()
  }

  return (
    <div className="d-flex justify-content-center bg-gray-50 min-h-screen">
      <div className="bg-white shadow-lg rounded-3 p-4 w-100" style={{ maxWidth: "1000px", marginTop: "110px", marginBottom: "80px" }}>
        <h2 className="text-2xl font-semibold text-start mb-3"> Add New Machine Details</h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          <Row>
            <Col lg="12">
              <div className="mb-4">
                <Label>Select Machine Type</Label>
                <Select value={roleOptions.find(option => option.value === machine.machineTypeId) || null}
                  onChange={handleRoleChange} options={roleOptions} classNamePrefix="select1-selection" placeholder="Select a machine type"  />
              </div>
            </Col>
            <Col lg="12">
              <div className="mb-4">
                <Label>Machine Number</Label>
                <Input type="number" name="name" value={machine.name} onChange={handleChange} placeholder="Machine Number"  />
              </div>
            </Col>
            <Col lg="12">
              <div className="mb-4">
                <Label>Machine Description</Label>
                <Input type="text" name="description" value={machine.description} onChange={handleChange} placeholder="Machine Description"  />
              </div>
            </Col>
            <Col lg="12">
              <div className="mb-4 flex items-center">
                <h5 className="font-size-14 mb-3 mr-3">IsActive</h5>
                <Switch onChange={handleSwitchChange} checked={machine.isActive} onColor="#0059a0" />
              </div>
            </Col>
          </Row>

          <div className="flex justify-end gap-4 pt-4">
            <Button type="submit" color="primary"> Submit </Button>{" "}
            <Button type="button" color="secondary" onClick={handleReset}> Cancel </Button>
          </div>
        </form>
      </div>

      {/* Error Modal */}
      <Modal isOpen={showErrorModal} toggle={() => setShowErrorModal(false)}>
        <ModalHeader toggle={() => setShowErrorModal(false)}> Error </ModalHeader>
        <ModalBody>{errorMessage}</ModalBody>
        <ModalFooter>
          <Button color="danger" onClick={() => setShowErrorModal(false)}>  Close </Button>
        </ModalFooter>
      </Modal>

      {/* Success Confirmation Modal */}
      <Modal isOpen={showSuccessModal} toggle={() => setShowSuccessModal(false)}>
        <ModalHeader toggle={() => setShowSuccessModal(false)}>Success</ModalHeader>
        <ModalBody>
          Machine has been Add successfully.
        </ModalBody>

      </Modal>

    </div>
  )
}

export default AddMachineDetails
