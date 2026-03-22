import { Toaster } from "@/components/ui/sonner";
import { useState } from "react";
import AppointmentsPage from "./components/AppointmentsPage";
import AuditLogPage from "./components/AuditLogPage";
import CarePlansPage from "./components/CarePlansPage";
import ClinicalNotesPage from "./components/ClinicalNotesPage";
import ConsentPage from "./components/ConsentPage";
import Dashboard from "./components/Dashboard";
import LabResultsPage from "./components/LabResultsPage";
import Layout from "./components/Layout";
import LoginPage from "./components/LoginPage";
import MedicationsPage from "./components/MedicationsPage";
import NotificationsPage from "./components/NotificationsPage";
import PatientDetail from "./components/PatientDetail";
import PatientsPage from "./components/PatientsPage";
import VitalsPage from "./components/VitalsPage";
import { INITIAL_APP_DATA } from "./demoData";
import type { AppData, DemoUser, PageName } from "./types";

export default function App() {
  const [currentUser, setCurrentUser] = useState<DemoUser | null>(null);
  const [currentPage, setCurrentPage] = useState<PageName>("dashboard");
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(
    null,
  );
  const [appData, setAppData] = useState<AppData>(INITIAL_APP_DATA);

  function handleLogin(user: DemoUser) {
    setCurrentUser(user);
    setCurrentPage("dashboard");
  }

  function handleLogout() {
    setCurrentUser(null);
    setCurrentPage("dashboard");
    setSelectedPatientId(null);
  }

  function handleNavigate(page: PageName, patientId?: string) {
    setCurrentPage(page);
    if (patientId) setSelectedPatientId(patientId);
  }

  if (!currentUser) {
    return (
      <>
        <LoginPage onLogin={handleLogin} />
        <Toaster />
      </>
    );
  }

  function renderPage() {
    if (!currentUser) return null;
    const props = {
      user: currentUser,
      data: appData,
      onDataChange: setAppData,
      onNavigate: handleNavigate,
    };
    switch (currentPage) {
      case "dashboard":
        return (
          <Dashboard
            user={currentUser}
            data={appData}
            onNavigate={handleNavigate}
          />
        );
      case "patients":
        return (
          <PatientsPage
            user={currentUser}
            data={appData}
            onNavigate={handleNavigate}
          />
        );
      case "patient-detail":
        return (
          <PatientDetail
            user={currentUser}
            data={appData}
            patientId={selectedPatientId}
            onNavigate={handleNavigate}
          />
        );
      case "appointments":
        return <AppointmentsPage {...props} />;
      case "medications":
        return <MedicationsPage {...props} />;
      case "vitals":
        return <VitalsPage {...props} />;
      case "lab-results":
        return <LabResultsPage user={currentUser} data={appData} />;
      case "clinical-notes":
        return <ClinicalNotesPage {...props} />;
      case "care-plans":
        return <CarePlansPage {...props} />;
      case "consent":
        return <ConsentPage {...props} />;
      case "audit-log":
        return <AuditLogPage user={currentUser} data={appData} />;
      case "notifications":
        return <NotificationsPage {...props} />;
      default:
        return (
          <Dashboard
            user={currentUser}
            data={appData}
            onNavigate={handleNavigate}
          />
        );
    }
  }

  return (
    <>
      <Layout
        user={currentUser}
        data={appData}
        currentPage={currentPage}
        onNavigate={handleNavigate}
        onLogout={handleLogout}
      >
        {renderPage()}
      </Layout>
      <Toaster />
    </>
  );
}
