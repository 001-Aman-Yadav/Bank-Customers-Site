import React, { createContext, useContext, useState, useEffect } from "react";
import { initialCustomers } from "../utils/mockData";

const CustomerContext = createContext();

const LOCAL_STORAGE_KEY = "bank_customers_db";

export function CustomerProvider({ children }) {
  const [customers, setCustomers] = useState(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.error("Error reading localStorage", e);
    }
    return initialCustomers;
  });

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(customers));
    } catch (e) {
      console.error("Error writing to localStorage", e);
    }
  }, [customers]);

  const addCustomer = (customerData) => {
    const newCustomer = {
      ...customerData,
      id: `cust-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setCustomers((prev) => [newCustomer, ...prev]);
    return newCustomer;
  };

  const updateCustomer = (id, updatedData) => {
    setCustomers((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...updatedData } : c))
    );
  };

  const deleteCustomer = (id) => {
    setCustomers((prev) => prev.filter((c) => c.id !== id));
  };

  const getCustomerById = (id) => {
    return customers.find((c) => c.id === id);
  };

  const getStats = () => {
    const totalCustomers = customers.length;
    const activeCustomers = customers.filter((c) => c.status === "Active").length;
    const blockedCustomers = customers.filter((c) => c.status === "Blocked").length;
    const totalBalance = customers.reduce((sum, c) => sum + (Number(c.balance) || 0), 0);

    // KYC and NPCI statistics
    const kycCompleted = customers.filter((c) => c.kycStatus === "Completed").length;
    const kycPending = customers.filter((c) => c.kycStatus === "Pending").length;
    const kycFailed = customers.filter((c) => c.kycStatus === "Failed").length;

    const npciLinked = customers.filter((c) => c.npciStatus === "Linked").length;
    const npciPending = customers.filter((c) => c.npciStatus === "Pending").length;
    const npciNotLinked = customers.filter((c) => c.npciStatus === "Not Linked").length;

    return {
      totalCustomers,
      activeCustomers,
      blockedCustomers,
      totalBalance,
      kycCompleted,
      kycPending,
      kycFailed,
      npciLinked,
      npciPending,
      npciNotLinked,
    };
  };

  return (
    <CustomerContext.Provider
      value={{
        customers,
        addCustomer,
        updateCustomer,
        deleteCustomer,
        getCustomerById,
        getStats,
      }}
    >
      {children}
    </CustomerContext.Provider>
  );
}

export function useCustomers() {
  const context = useContext(CustomerContext);
  if (!context) {
    throw new Error("useCustomers must be used within a CustomerProvider");
  }
  return context;
}
