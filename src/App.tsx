import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import PatientAppointmentSearch from "./Pages/ManualArrive/index";
import Index from "./Pages/V4/infopage";
import ActivePatientsView from "./Pages/ManualArrive/ActivePatientsView";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/search" element={<PatientAppointmentSearch />} />
        <Route path="/" element={<Index />} />
        <Route path="/active" element={<ActivePatientsView />} />
      </Routes>
    </Router>
  );
}

export default App;
