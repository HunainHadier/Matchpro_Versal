import React from "react";

// Profile
import UserProfile from "../pages/Authentication/UserProfile";


// Authentication related pages
import Login from "../pages/Authentication/Login";
import Logout from "../pages/Authentication/Logout";
import Register from "../pages/Authentication/Register";
import ForgetPwd from "../pages/Authentication/ForgetPassword";

//  // Inner Authentication
import Login1 from "../pages/AuthenticationInner/Login";
import Login2 from "../pages/AuthenticationInner/Login2";
import Register1 from "../pages/AuthenticationInner/Register";
import Register2 from "../pages/AuthenticationInner/Register2";
import Recoverpw from "../pages/AuthenticationInner/Recoverpw";
import Recoverpw2 from "../pages/AuthenticationInner/Recoverpw2";
import ForgetPwd1 from "../pages/AuthenticationInner/ForgetPassword";
import LockScreen from "../pages/AuthenticationInner/auth-lock-screen";
import LockScreen2 from "../pages/AuthenticationInner/auth-lock-screen-2";
import ConfirmMail from "../pages/AuthenticationInner/page-confirm-mail";
import ConfirmMail2 from "../pages/AuthenticationInner/page-confirm-mail-2";
import EmailVerification from "../pages/AuthenticationInner/auth-email-verification";
import EmailVerification2 from "../pages/AuthenticationInner/auth-email-verification-2";
import TwostepVerification from "../pages/AuthenticationInner/auth-two-step-verification";
import TwostepVerification2 from "../pages/AuthenticationInner/auth-two-step-verification-2";

// Dashboard
import Dashboard from "../pages/Dashboard/index";






import BankTable from "../pages/Tables/BankTable";
import BonusTable from "../pages/Tables/BonusTable";
import PullTable from "../pages/Tables/PullTable";
import TicketTable from "../pages/Tables/TicketTable";
import ReportTable from "../pages/Tables/ReportTable";
import DrawingTable from "../pages/Tables/DrawingTable";
import CustomersTable from "../pages/Tables/CustomersTable";
import MachineTable from "../pages/Tables/MachineTable";
import RaffleTable from "../pages/Tables/RaffleTable";
import MatchTable from "../pages/Tables/MatchTable";
import ExpenseTable from "../pages/Tables/ExpenseTable";
import ShiftTable from "../pages/Tables/ShiftTable";
import UserTable from "../pages/Tables/UserTable";
import ReadingTable from "../pages/Tables/ReadingTable";
import TicketoutTable from "../pages/Tables/TicketoutTable";
import TicketlistTable from "../pages/Tables/TicketlistTable";
import ListticketTable from "../pages/Tables/ListticketTable";
import EmployeeTable from "../pages/Tables/EmployeeTable";
import PointReportTable from "../pages/Tables/PointReportTable";
import ExpensetypeTable from "../pages/Tables/ExpensetypeTable";
import MonthEnd from "../pages/Tables/MonthEnd";








import UserList from "../pages/Forms/UpdateUser";
import UpdatesUser from "../pages/Forms/UpdatesUser";
import AddUser from "../pages/Forms/AddUser";
import AddMachineDetails from "../pages/Forms/AddMachineDetails";
import AddBank from "../pages/Forms/AddBank";
import AddPulls from "../pages/Forms/AddPulls";
import AddDrawingsDetails from "../pages/Forms/AddDrawingsDetails";
import DetailsTicket from "../pages/Forms/DetailsTicket";
import AddCustomer from "../pages/Forms/AddCustomer";
import TicketPoint from "../pages/Forms/TicketPoint";
import UpdateCustomers from "../pages/Forms/UpdateCustomers";
import OtherSetting from "../pages/Forms/OtherSetting";
import AddRaffleDetails from "../pages/Forms/AddRaffleDetails";
import ShiftForm from "../pages/Forms/ShiftForm";
import UpdateForm from "../pages/Forms/UpdatesShift";
import ExpenseTypeDetail from "../pages/Forms/ExpenseTypeDetail";
import UpdateExpense from "../pages/Forms/UpdateExpense";
import UpdateMachine from "../pages/Forms/UpdateMachine";
import Updateticket from "../pages/Forms/Updateticket";
import PullDetail from "../pages/Forms/PullDetail";
import UpdateUser from "../pages/Forms/UpdateUser";
import AddExpenseType from "pages/Forms/UpdateExpenseType";
import UpdatePull from "pages/Forms/UpdatePull";
import UpdateBank from "pages/Forms/UpdateBank";
import EndShiftForm from "pages/Forms/EndShiftForm";
import UpdateBonus from "pages/Forms/UpdateBonus";
import UpdateShift from "../pages/Forms/UpdatesShift";
import AddExpenseDetails from "../pages/Forms/AddExpenseDetails";
import AddBonusDetails from "../pages/Forms/AddBonusDetails";










import VerifyCustomer from "pages/Forms/VerifyCustomer";
import EditRaffles from "pages/Forms/EditRaffles";
import EditDrawings from "pages/Forms/EditDrawing";
import UpdateMatch from "pages/Forms/UpdateMatch";
import Expense from "pages/Forms/Expense";
import ForgetPassword from "pages/AuthenticationInner/ForgetPassword";
import Unauthorized from "pages/Authentication/Unauthorized";
import ForgetPasswordPage from "../pages/AuthenticationInner/ForgetPassword";






const userRoutes = [
  { path: "/dashboard", component: <Dashboard /> },
  { path: "/unauthorized", component: <Unauthorized /> },


  // //profile
  { path: "/profile", component: <UserProfile /> },
  

  //Email
  // { path: "/email-inbox", component: <EmailInbox /> },
  // { path: "/email-read", component: <EmailRead /> },
  // { path: "/email-compose", component: <EmailCompose /> },





  { path: "/pull", component: <PullTable /> },
  { path: "/bank", component: <BankTable /> },
  { path: "/bonus", component: <BonusTable /> },
  { path: "/ticket", component: <TicketTable /> },
  { path: "/report", component: <ReportTable /> },
  { path: "/drawing", component: <DrawingTable /> },
  { path: "/customers", component: <CustomersTable /> },
  { path: "/machine", component: <MachineTable /> },
  { path: "/raffle", component: <RaffleTable /> },
  { path: "/match", component: <MatchTable /> },
  { path: "/expense", component: <ExpenseTable /> },
  { path: "/shift", component: <ShiftTable /> },
  { path: "/userlist", component: <UserTable /> , roles: ["Admin", "Owner"]},
  { path: "/reading", component: <ReadingTable /> },
  { path: "/ticketout", component: <TicketoutTable /> },
  { path: "/ticketlist", component: <TicketlistTable /> },
  { path: "/listticket", component: <ListticketTable /> },
  { path: "/employee", component: <EmployeeTable /> },
  { path: "/pointreport", component: <PointReportTable /> },
  { path: "/expensetype", component: <ExpensetypeTable /> },
  { path: "/monthend", component: <MonthEnd /> },




 
  { path: "/updateuserdetails/:id", component: <UpdateUser /> },

  { path: "/updatesuser", component: <UpdatesUser /> },
  { path: "/adduser", component: <AddUser /> , roles: ["Admin", "Owner"]},
  { path: "/addexpensedetails", component: <AddExpenseDetails/> }, 
  { path: "/addmachinedetails", component: <AddMachineDetails/> },
  { path: "/addbank", component: <AddBank/> },
  { path: "/addbonusdetails", component: <AddBonusDetails/> },
  { path: "/addpulls", component: <AddPulls/> },
  { path: "/adddrawingsdetails", component: <AddDrawingsDetails/> },
  { path: "/detailsticket", component: <DetailsTicket/> },
  { path: "/addcustomer", component: <AddCustomer/> },
  { path: "/ticketpoint", component: <TicketPoint/> },
  { path: "/verifycustomer", component: <VerifyCustomer /> },
  { path: "/updatecustomers/:id", component: <UpdateCustomers/> },
  { path: "/othersetting", component: <OtherSetting/> },
  { path: "/addraffledetails", component: <AddRaffleDetails/> },
  { path: "/shiftform", component: <ShiftForm/> },
  { path: "/updateform", component: <UpdateForm/> },
  { path: "/addexpensetype", component: <ExpenseTypeDetail/> },
  { path: "/expensetype/:id", component: <AddExpenseType /> },
  { path: "/updateexpense/:id", component: <UpdateExpense/> },
  { path: "/updatemachine/:id", component: <UpdateMachine/> },
  { path: "/updateticket/:id", component: <Updateticket/> },
  { path: "/pulldetail", component: <PullDetail/> },
  { path: "/updatepull/:id", component: <UpdatePull /> },
  { path: "/updatebank/:id", component: <UpdateBank/> },
  { path: "/updatebounse/:id", component: <UpdateBonus /> },
  { path: "/updateshift/:id", component: <UpdateShift /> },
  { path: "/endform", component: <EndShiftForm /> },
  { path: "/editraffle/:id", component: <EditRaffles /> },
  { path: "/editdrawing/:id", component: <EditDrawings /> },
  { path: "/updateexpensetype/:id", component: <Expense /> },
  { path: "/updateMatchPoint/:id", component: <UpdateMatch /> },
  { path: "/forgotpassword", component: <ForgetPassword /> },

  // this route should be at the end of all other routes
  { path: "/", component: <Dashboard /> },
];

const authRoutes = [
  { path: "/logout", component: <Logout /> },
  { path: "/login", component: <Login /> },
  { path: "/forgot-password", component: <ForgetPasswordPage /> },
  { path: "/register", component: <Register /> },

 

  // Authentication Inner
  { path: "/pageslogin", component: <Login1 /> },
  { path: "/pageslogin-2", component: <Login2 /> },
  { path: "/pagesregister", component: <Register1 /> },
  { path: "/pagesregister-2", component: <Register2 /> },
  { path: "/pagerecoverpw", component: <Recoverpw /> },
  { path: "/pagerecoverpw-2", component: <Recoverpw2 /> },
  { path: "/pagesforgot-pwd", component: <ForgetPwd1 /> },
  { path: "/auth-lock-screen", component: <LockScreen /> },
  { path: "/auth-lock-screen-2", component: <LockScreen2 /> },
  { path: "/page-confirm-mail", component: <ConfirmMail /> },
  { path: "/page-confirm-mail-2", component: <ConfirmMail2 /> },
  { path: "/auth-email-verification", component: <EmailVerification /> },
  { path: "/auth-email-verification-2", component: <EmailVerification2 /> },
  { path: "/auth-two-step-verification", component: <TwostepVerification /> },
  { path: "/auth-two-step-verification-2", component: <TwostepVerification2 /> },
];

export { userRoutes, authRoutes };
