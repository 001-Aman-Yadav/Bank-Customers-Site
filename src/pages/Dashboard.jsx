import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { useCustomers } from "../hooks/useCustomers";
import StatsCard from "../components/StatsCard";
import { StatsCardSkeleton, TableSkeleton } from "../components/SkeletonLoader";
import { 
  Users, 
  UserCheck, 
  UserX, 
  ArrowRight,
  TrendingUp,
  Plus,
  Fingerprint,
  Link as LinkIcon,
  MapPin,
  CheckCircle2,
  AlertCircle
} from "lucide-react";

export default function Dashboard() {
  const { customers, getStats } = useCustomers();
  const [loading, setLoading] = useState(true);
  const [dashboardFilter, setDashboardFilter] = useState("All"); // "All", "Completed", "Pending"

  // Simulate loading skeleton for premium UX feel
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 400);
    return () => clearTimeout(timer);
  }, []);

  const stats = getStats();

  // Helper to determine customer purpose ("kaam")
  const getCustomerPurpose = (customer) => {
    const isKycActive = customer.kycStatus === "Completed" || customer.kycDocNumber;
    const isNpciActive = customer.npciStatus === "Linked" || customer.npciConsentSigned === "Yes";

    if (isKycActive && isNpciActive) {
      return {
        label: "KYC & NPCI Both",
        className: "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/30 dark:text-purple-400 dark:border-purple-900/50",
        icon: Fingerprint,
      };
    }
    if (isNpciActive) {
      return {
        label: "NPCI Seeding",
        className: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900/50",
        icon: LinkIcon,
      };
    }
    return {
      label: "KYC Verification",
      className: "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/30 dark:text-indigo-400 dark:border-indigo-900/50",
      icon: Fingerprint,
    };
  };

  // Filter customers based on clicked stat card
  const filteredCustomers = useMemo(() => {
    let list = [...customers].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    if (dashboardFilter === "Completed") {
      list = list.filter((c) => c.kycStatus === "Completed" || c.npciStatus === "Linked");
    } else if (dashboardFilter === "Pending") {
      list = list.filter((c) => c.kycStatus === "Pending" || c.npciStatus === "Pending");
    }

    return list;
  }, [customers, dashboardFilter]);

  if (loading) {
    return (
      <div className="space-y-8 animate-fade-in">
        {/* Header Skeleton */}
        <div className="flex justify-between items-center">
          <div className="space-y-2">
            <div className="h-8 w-48 bg-slate-200 dark:bg-slate-700 rounded" />
            <div className="h-4 w-64 bg-slate-200 dark:bg-slate-700 rounded" />
          </div>
        </div>

        {/* Stats Grid Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatsCardSkeleton />
          <StatsCardSkeleton />
          <StatsCardSkeleton />
        </div>

        {/* Recent customers Skeleton */}
        <TableSkeleton rows={5} cols={6} />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Dashboard
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Click any section card below to view its customer records right here on the dashboard.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/customers/add"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-600/20 transition-all duration-200 shrink-0 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add Customer
          </Link>
        </div>
      </div>

      {/* Stats Cards Grid (Clickable Filters) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Total Customers */}
        <div 
          onClick={() => setDashboardFilter("All")}
          className={`cursor-pointer rounded-2xl transition-all duration-200 ${
            dashboardFilter === "All" ? "ring-2 ring-indigo-500 shadow-lg scale-[1.01]" : "hover:scale-[1.01]"
          }`}
        >
          <StatsCard
            title="TOTAL CUSTOMERS"
            value={stats.totalCustomers}
            icon={Users}
            description="Showing all customer records serial wise"
            trend={{ value: dashboardFilter === "All" ? "Active View" : "Click to view", positive: true }}
            type="indigo"
          />
        </div>

        {/* Completed Customers */}
        <div 
          onClick={() => setDashboardFilter("Completed")}
          className={`cursor-pointer rounded-2xl transition-all duration-200 ${
            dashboardFilter === "Completed" ? "ring-2 ring-emerald-500 shadow-lg scale-[1.01]" : "hover:scale-[1.01]"
          }`}
        >
          <StatsCard
            title="COMPLETED CUSTOMERS"
            value={stats.kycCompleted}
            icon={UserCheck}
            description="Verified & Linked profiles"
            trend={{ value: dashboardFilter === "Completed" ? "Active View" : "Click to view", positive: true }}
            type="emerald"
          />
        </div>

        {/* Pending Customers */}
        <div 
          onClick={() => setDashboardFilter("Pending")}
          className={`cursor-pointer rounded-2xl transition-all duration-200 ${
            dashboardFilter === "Pending" ? "ring-2 ring-amber-500 shadow-lg scale-[1.01]" : "hover:scale-[1.01]"
          }`}
        >
          <StatsCard
            title="PENDING CUSTOMERS"
            value={stats.kycPending}
            icon={UserX}
            description="Awaiting verification officer action"
            trend={{ value: dashboardFilter === "Pending" ? "Active View" : "Click to view", positive: false }}
            type="amber"
          />
        </div>
      </div>

      {/* Main Table Section */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Customer Records Serial-Wise Table */}
        <div className="xl:col-span-2 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700/50 shadow-md overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-slate-50/50 dark:bg-slate-800/50">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {dashboardFilter === "All" && "All Customer Records"}
                  {dashboardFilter === "Completed" && "Completed Customer Records"}
                  {dashboardFilter === "Pending" && "Pending Customer Records"}
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
                  {filteredCustomers.length} Total
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Serial by serial list of customer data, purpose ("kaam"), and verification status.
              </p>
            </div>
            
            {/* Quick Filter Switcher Pills */}
            <div className="flex gap-1 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl">
              <button
                onClick={() => setDashboardFilter("All")}
                className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all ${
                  dashboardFilter === "All" ? "bg-white dark:bg-slate-800 text-indigo-600 shadow-xs" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                All
              </button>
              <button
                onClick={() => setDashboardFilter("Completed")}
                className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all ${
                  dashboardFilter === "Completed" ? "bg-white dark:bg-slate-800 text-emerald-600 shadow-xs" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Completed
              </button>
              <button
                onClick={() => setDashboardFilter("Pending")}
                className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all ${
                  dashboardFilter === "Pending" ? "bg-white dark:bg-slate-800 text-amber-600 shadow-xs" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Pending
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            {filteredCustomers.length === 0 ? (
              <div className="p-12 text-center text-slate-500 dark:text-slate-400">
                <Users className="h-10 w-10 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
                <p className="font-semibold text-slate-800 dark:text-slate-200">No {dashboardFilter.toLowerCase()} customers found.</p>
                <p className="text-xs text-slate-400 mt-1">Click "Add Customer" to add new records to the system.</p>
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-700 text-xs font-bold text-slate-400 uppercase bg-slate-50/30 dark:bg-slate-900/10">
                    <th className="px-4 py-3.5 text-center">S.No</th>
                    <th className="px-6 py-3.5">Customer Details</th>
                    <th className="px-6 py-3.5">Account No.</th>
                    <th className="px-6 py-3.5">Purpose / Section ("Kaam")</th>
                    <th className="px-6 py-3.5 text-center">KYC Status</th>
                    <th className="px-6 py-3.5 text-center">NPCI Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60">
                  {filteredCustomers.map((customer, index) => {
                    const purpose = getCustomerPurpose(customer);
                    const PurposeIcon = purpose.icon;

                    return (
                      <tr
                        key={customer.id}
                        className="hover:bg-slate-50/60 dark:hover:bg-slate-700/30 transition-colors"
                      >
                        {/* Serial Number */}
                        <td className="px-4 py-4 text-center font-black text-slate-400 text-xs font-mono">
                          #{index + 1}
                        </td>

                        {/* Customer Details */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="h-9 w-9 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-xs shrink-0 shadow-xs">
                              {customer.fullName.charAt(0)}
                            </div>
                            <div>
                              <div className="font-bold text-slate-900 dark:text-white text-sm">
                                {customer.fullName}
                              </div>
                              <div className="text-xs text-slate-400 dark:text-slate-400">
                                {customer.phone}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Account Number */}
                        <td className="px-6 py-4 font-mono text-sm font-semibold text-slate-700 dark:text-slate-300">
                          {customer.accountNumber}
                        </td>

                        {/* Purpose / Section Badge ("Kaam") */}
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-extrabold border ${purpose.className}`}>
                            <PurposeIcon className="h-3 w-3" />
                            {purpose.label}
                          </span>
                        </td>

                        {/* KYC Status */}
                        <td className="px-6 py-4 text-center">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                            customer.kycStatus === "Completed"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400"
                              : "bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/30 dark:text-amber-400"
                          }`}>
                            {customer.kycStatus === "Completed" ? <CheckCircle2 className="h-3 w-3" /> : <AlertCircle className="h-3 w-3" />}
                            {customer.kycStatus || "Pending"}
                          </span>
                        </td>

                        {/* NPCI Status */}
                        <td className="px-6 py-4 text-center">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                            customer.npciStatus === "Linked"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400"
                              : "bg-slate-100 text-slate-600 border border-slate-200 dark:bg-slate-800 dark:text-slate-400"
                          }`}>
                            {customer.npciStatus || "Not Linked"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Apex Bank Overview Sidebar */}
        <div className="bg-gradient-to-br from-indigo-900 to-indigo-950 text-white rounded-2xl p-6 shadow-lg border border-indigo-850 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -right-16 -top-16 w-48 h-48 rounded-full bg-indigo-500/20 blur-3xl pointer-events-none" />
          <div className="absolute -left-16 -bottom-16 w-48 h-48 rounded-full bg-purple-500/20 blur-3xl pointer-events-none" />

          <div className="space-y-6 relative z-10">
            <div className="inline-flex p-3 rounded-xl bg-white/10 text-indigo-200">
              <TrendingUp className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold tracking-tight">Apex Bank Overview</h3>
              <p className="text-sm text-indigo-200/85 mt-2 leading-relaxed">
                Centralized portal for managing KYC verifications and NPCI Aadhaar mappings.
              </p>
            </div>

            <div className="pt-4 space-y-3.5">
              <div className="flex justify-between items-center text-sm border-b border-indigo-800 pb-2">
                <span className="text-indigo-200/90">System Health Status</span>
                <span className="font-bold text-emerald-400 flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
                  Operational
                </span>
              </div>
              <div className="flex justify-between items-center text-sm border-b border-indigo-800 pb-2">
                <span className="text-indigo-200/90">Total Registered Clients</span>
                <span className="font-bold text-white">
                  {stats.totalCustomers}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-indigo-200/90">Currently Filtered</span>
                <span className="font-bold text-amber-300">
                  {filteredCustomers.length} Records
                </span>
              </div>
            </div>
          </div>

          <div className="mt-8 relative z-10 space-y-2">
            <button
              onClick={() => setDashboardFilter("All")}
              className={`w-full py-3 px-4 inline-flex justify-center items-center gap-2 rounded-xl text-indigo-900 font-bold transition-all text-sm shadow-md cursor-pointer ${
                dashboardFilter === "All" ? "bg-amber-300 hover:bg-amber-400" : "bg-white hover:bg-indigo-50"
              }`}
            >
              Show All Customers Serial Wise
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
