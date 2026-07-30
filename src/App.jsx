import { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { CustomerProvider } from "./context/CustomerContext";
import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import CustomerList from "./pages/CustomerList";
import CustomerFormPage from "./pages/CustomerFormPage";
import KycStatus from "./pages/KycStatus";
import NpciStatus from "./pages/NpciStatus";

export default function App() {
  const [isDark, setIsDark] = useState(() => {
    try {
      const saved = localStorage.getItem("bank_theme");
      if (saved) return saved === "dark";
    } catch (e) {
      console.error(e);
    }
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  const [isCollapsed, setIsCollapsed] = useState(false);

  // Apply dark class to document root
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add("dark");
      localStorage.setItem("bank_theme", "dark");
    } else {
      root.classList.remove("dark");
      localStorage.setItem("bank_theme", "light");
    }
  }, [isDark]);

  const toggleTheme = () => setIsDark(!isDark);

  return (
    <CustomerProvider>
      <Router>
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors duration-200">
          {/* Main Layout Container */}
          <div className="flex flex-col lg:flex-row min-h-screen">
            {/* Controlled Sidebar */}
            <Sidebar
              isDark={isDark}
              toggleTheme={toggleTheme}
              isCollapsed={isCollapsed}
              setIsCollapsed={setIsCollapsed}
            />

            {/* Main Content Area */}
            <main
              className={`flex-1 min-h-screen p-4 sm:p-6 md:p-8 lg:p-10 transition-all duration-300
                ${isCollapsed ? "lg:pl-24" : "lg:pl-72"}
              `}
            >
              <div className="max-w-7xl mx-auto">
                <Routes>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/customers" element={<Navigate to="/kyc-status" replace />} />
                  <Route path="/customers/add" element={<CustomerFormPage />} />
                  <Route path="/customers/edit/:id" element={<CustomerFormPage />} />
                  <Route path="/kyc-status" element={<KycStatus />} />
                  <Route path="/npci-status" element={<NpciStatus />} />
                  {/* Fallback route */}
                  <Route
                    path="*"
                    element={
                      <div className="py-20 text-center space-y-4">
                        <h2 className="text-2xl font-bold text-slate-805 dark:text-white">Page Not Found</h2>
                        <p className="text-slate-505 dark:text-slate-400">The requested panel does not exist or has been relocated.</p>
                      </div>
                    }
                  />
                </Routes>
              </div>
            </main>
          </div>
        </div>

        {/* Global Toast Alert Notifications */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            className: "dark:bg-slate-800 dark:text-white border dark:border-slate-700 font-medium",
            success: {
              iconTheme: {
                primary: "#4f46e5",
                secondary: "#fff",
              },
            },
          }}
        />
      </Router>
    </CustomerProvider>
  );
}
