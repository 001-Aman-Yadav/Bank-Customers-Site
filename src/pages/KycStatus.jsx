import { useState, useMemo, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCustomers } from "../hooks/useCustomers";
import { useDebounce } from "../hooks/useDebounce";
import ConfirmModal from "../components/ConfirmModal";
import CustomerDetailsModal from "../components/CustomerDetailsModal";
import {
  Fingerprint,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Search,
  Plus,
  Edit2,
  Trash2,
  Check,
  UserCheck,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Users,
  Eye
} from "lucide-react";
import toast from "react-hot-toast";

export default function KycStatus() {
  const { customers, updateCustomer, deleteCustomer, getStats } = useCustomers();
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState("");
  const [kycFilter, setKycFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);

  // Full Details Modal State
  const [viewModalCustomer, setViewModalCustomer] = useState(null);

  // Deletion state
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [customerToDelete, setCustomerToDelete] = useState(null);

  // Edit KYC Modal state
  const [isKycModalOpen, setIsKycModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);

  // Kyc Modal form fields state
  const [kycForm, setKycForm] = useState({
    kycStatus: "Pending",
    kycIdType: "Aadhaar",
    kycDocNumber: "",
    kycVerifiedBy: "",
    kycVerifyDate: "",
    kycRemarks: ""
  });

  const ITEMS_PER_PAGE = 6;
  const debouncedSearch = useDebounce(searchTerm, 300);
  const stats = getStats();

  // Reset pagination on filter change
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, kycFilter]);

  // Filtering Logic
  const filteredCustomers = useMemo(() => {
    return customers.filter((c) => {
      const matchesSearch =
        c.fullName.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        (c.aadhaarNumber || "").includes(debouncedSearch) ||
        (c.panNumber || "").toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        c.accountNumber.includes(debouncedSearch);

      const matchesStatus = kycFilter === "All" ? true : c.kycStatus === kycFilter;

      return matchesSearch && matchesStatus;
    });
  }, [customers, debouncedSearch, kycFilter]);

  // Pagination Logic
  const totalPages = Math.max(1, Math.ceil(filteredCustomers.length / ITEMS_PER_PAGE));
  const paginatedCustomers = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredCustomers.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredCustomers, currentPage]);

  const kycCompletePercent = stats.totalCustomers
    ? Math.round((stats.kycCompleted / stats.totalCustomers) * 100)
    : 0;

  // Trigger Edit KYC Modal
  const openKycModal = (customer) => {
    setEditingCustomer(customer);
    setKycForm({
      kycStatus: customer.kycStatus || "Pending",
      kycIdType: customer.kycIdType || "Aadhaar",
      kycDocNumber: customer.kycDocNumber || "",
      kycVerifiedBy: customer.kycVerifiedBy || "Admin",
      kycVerifyDate: customer.kycVerifyDate || new Date().toISOString().split("T")[0],
      kycRemarks: customer.kycRemarks || ""
    });
    setIsKycModalOpen(true);
  };

  // Submit KYC verification data
  const handleKycFormSubmit = (e) => {
    e.preventDefault();
    if (!kycForm.kycDocNumber.trim()) {
      toast.error("Document ID number is required.");
      return;
    }
    if (!kycForm.kycVerifiedBy.trim()) {
      toast.error("Officer name is required.");
      return;
    }

    if (editingCustomer) {
      updateCustomer(editingCustomer.id, kycForm);
      toast.success(`KYC verification updated for ${editingCustomer.fullName}!`);
      setIsKycModalOpen(false);
      setEditingCustomer(null);
    }
  };

  // Trigger Profile Delete Modal
  const handleDeleteTrigger = (id) => {
    const target = customers.find((c) => c.id === id);
    if (target) {
      setCustomerToDelete(target);
      setIsDeleteModalOpen(true);
    }
  };

  // Confirm Profile Deletion
  const handleDeleteConfirm = () => {
    if (customerToDelete) {
      deleteCustomer(customerToDelete.id);
      toast.success(`Customer "${customerToDelete.fullName}" deleted successfully.`);
      setCustomerToDelete(null);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            KYC Verification Panel
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Review customer identity proofs, verify documents, and manage individual KYC statuses.
          </p>
        </div>
        <Link
          to="/customers/add?mode=kyc"
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl text-white bg-indigo-600 hover:bg-indigo-755 shadow-md transition-all duration-200 shrink-0 self-start sm:self-auto cursor-pointer"
        >
          <Plus className="h-4.5 w-4.5" />
          Add Customer
        </Link>
      </div>

      {/* Aggregate Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* All KYC */}
        <div 
          onClick={() => setKycFilter("All")}
          className={`bg-white dark:bg-slate-800 rounded-2xl border-l-4 border-indigo-500 p-6 shadow-md cursor-pointer transition-all duration-200 hover:scale-[1.01] ${kycFilter === "All" ? "ring-2 ring-indigo-500/50" : ""}`}
        >
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">ALL KYC</p>
              <h3 className="text-3xl font-black text-slate-900 dark:text-white">{stats.totalCustomers}</h3>
              <p className="text-xs text-slate-400 dark:text-slate-500">Total registered KYC profiles</p>
            </div>
            <div className="p-3 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 rounded-xl">
              <Users className="h-6 w-6" />
            </div>
          </div>
          <div className="mt-3 w-full bg-slate-100 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
            <div className="bg-indigo-500 h-full transition-all duration-550" style={{ width: "100%" }} />
          </div>
        </div>

        {/* KYC Pending */}
        <div 
          onClick={() => setKycFilter("Pending")}
          className={`bg-white dark:bg-slate-800 rounded-2xl border-l-4 border-amber-500 p-6 shadow-md cursor-pointer transition-all duration-200 hover:scale-[1.01] ${kycFilter === "Pending" ? "ring-2 ring-amber-500/50" : ""}`}
        >
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">KYC PENDING</p>
              <h3 className="text-3xl font-black text-slate-900 dark:text-white">{stats.kycPending}</h3>
              <p className="text-xs text-slate-400 dark:text-slate-500">Awaiting verification officers</p>
            </div>
            <div className="p-3 bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 rounded-xl">
              <AlertCircle className="h-6 w-6" />
            </div>
          </div>
          <div className="mt-3 w-full bg-slate-100 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
            <div 
              className="bg-amber-500 h-full transition-all duration-550" 
              style={{ width: `${stats.totalCustomers ? Math.round((stats.kycPending / stats.totalCustomers) * 100) : 0}%` }} 
            />
          </div>
        </div>

        {/* KYC Completed */}
        <div 
          onClick={() => setKycFilter("Completed")}
          className={`bg-white dark:bg-slate-800 rounded-2xl border-l-4 border-emerald-500 p-6 shadow-md cursor-pointer transition-all duration-200 hover:scale-[1.01] ${kycFilter === "Completed" ? "ring-2 ring-emerald-500/50" : ""}`}
        >
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">KYC COMPLETED</p>
              <h3 className="text-3xl font-black text-slate-900 dark:text-white">{stats.kycCompleted}</h3>
              <p className="text-xs text-slate-400 dark:text-slate-500">{kycCompletePercent}% of total accounts</p>
            </div>
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 rounded-xl">
              <CheckCircle2 className="h-6 w-6" />
            </div>
          </div>
          <div className="mt-3 w-full bg-slate-100 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
            <div className="bg-emerald-500 h-full transition-all duration-550" style={{ width: `${kycCompletePercent}%` }} />
          </div>
        </div>
      </div>

      {/* Toolbar filter */}
      <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-700/50 shadow-sm flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by name, Aadhaar, PAN or account..."
            className="w-full pl-11 pr-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-slate-100 placeholder-slate-400 transition-all"
          />
        </div>

        {/* Filter buttons */}
        <div className="flex gap-1 bg-slate-50 dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-700/80">
          {[
            { label: "All KYC", value: "All", icon: Users },
            { label: "Completed", value: "Completed", icon: CheckCircle2 },
            { label: "Pending", value: "Pending", icon: AlertCircle }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.value}
                onClick={() => setKycFilter(tab.value)}
                className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-all duration-150 cursor-pointer
                  ${
                    kycFilter === tab.value
                      ? "bg-white dark:bg-slate-800 text-indigo-650 dark:text-indigo-400 shadow-xs border border-slate-200/50 dark:border-slate-700"
                      : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                  }
                `}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* KYC Database Table */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700/50 shadow-md overflow-hidden">
        {filteredCustomers.length === 0 ? (
          <div className="p-12 text-center">
            <Fingerprint className="h-12 w-12 text-slate-350 dark:text-slate-655 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">No KYC Records Found</h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1 max-w-sm mx-auto">
              Check spelling or try adjusting filter parameters.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/10 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">
                  <th className="px-6 py-4">Customer Details</th>
                  <th className="px-6 py-4">Document Details</th>
                  <th className="px-6 py-4">Verification Agent</th>
                  <th className="px-6 py-4">Verify Date</th>
                  <th className="px-6 py-4 text-center">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-150 dark:divide-slate-700/60 text-sm">
                {paginatedCustomers.map((customer) => (
                  <tr
                    key={customer.id}
                    className="hover:bg-slate-55/40 dark:hover:bg-slate-700/20 transition-all duration-150"
                  >
                    {/* Customer */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm shadow-sm shrink-0">
                          {customer.fullName.charAt(0)}
                        </div>
                        <div>
                          <span className="font-semibold text-slate-900 dark:text-white block text-sm">
                            {customer.fullName}
                          </span>
                          <span className="text-xs text-slate-455 dark:text-slate-500 font-mono">
                            A/C: {customer.accountNumber}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Doc Details */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-col">
                        <span className="font-semibold text-slate-800 dark:text-slate-300">
                          {customer.kycIdType || "Aadhaar"} Verification
                        </span>
                        <span className="text-xs font-mono text-slate-400 dark:text-slate-500 mt-0.5">
                          No: {customer.kycDocNumber || customer.aadhaarNumber || "Missing"}
                        </span>
                      </div>
                    </td>

                    {/* Verified By */}
                    <td className="px-6 py-4 whitespace-nowrap font-medium text-slate-600 dark:text-slate-400">
                      {customer.kycVerifiedBy || "Not Verified"}
                    </td>

                    {/* Verify Date */}
                    <td className="px-6 py-4 whitespace-nowrap font-mono text-slate-555 dark:text-slate-400">
                      {customer.kycVerifyDate || "N/A"}
                    </td>

                    {/* Status Badge */}
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <span className={`inline-flex items-center gap-1.2 px-2.5 py-1 rounded-full text-xs font-bold
                        ${
                          customer.kycStatus === "Completed"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900/50"
                            : customer.kycStatus === "Failed"
                            ? "bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/30 dark:text-rose-400 dark:border-rose-900/50"
                            : "bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-900/50"
                        }
                      `}>
                        <span className={`h-1.5 w-1.5 rounded-full 
                          ${customer.kycStatus === "Completed" ? "bg-emerald-500" : customer.kycStatus === "Failed" ? "bg-rose-500" : "bg-amber-500"}`} 
                        />
                        {customer.kycStatus || "Pending"}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className="flex justify-end items-center gap-2">
                        {/* View Full Customer Details */}
                        <button
                          onClick={() => setViewModalCustomer(customer)}
                          className="p-1.5 rounded-lg text-indigo-600 bg-indigo-50 hover:bg-indigo-100 dark:text-indigo-400 dark:bg-indigo-950/40 dark:hover:bg-indigo-900/50 transition-colors cursor-pointer"
                          title="View Full Customer Data"
                        >
                          <Eye className="h-4.5 w-4.5" />
                        </button>
                        {/* Verify Form Modal Action */}
                        <button
                          onClick={() => openKycModal(customer)}
                          className="px-2.5 py-1.5 inline-flex items-center gap-1 text-xs font-bold rounded-lg text-indigo-650 bg-indigo-50 hover:bg-indigo-100 dark:text-indigo-400 dark:bg-indigo-950/20 dark:hover:bg-indigo-900/30 transition-all border border-indigo-200/50 dark:border-indigo-900/50 cursor-pointer"
                          title="Fill KYC Form"
                        >
                          <Fingerprint className="h-3.5 w-3.5" />
                          Verify
                        </button>
                        {/* Edit Profile */}
                        <button
                          onClick={() => navigate(`/customers/edit/${customer.id}`)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-700/60 transition-colors cursor-pointer"
                          title="Edit Profile"
                        >
                          <Edit2 className="h-4.5 w-4.5" />
                        </button>
                        {/* Delete Profile */}
                        <button
                          onClick={() => handleDeleteTrigger(customer.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-650 hover:bg-rose-50 dark:text-slate-450 dark:hover:text-rose-450 dark:hover:bg-slate-700/60 transition-colors cursor-pointer"
                          title="Delete Customer"
                        >
                          <Trash2 className="h-4.5 w-4.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Panel */}
        {filteredCustomers.length > 0 && (
          <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-700 flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-50/20 dark:bg-slate-800/40">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Showing <span className="font-semibold text-slate-800 dark:text-white">{Math.min(filteredCustomers.length, (currentPage - 1) * ITEMS_PER_PAGE + 1)}</span> to{" "}
              <span className="font-semibold text-slate-800 dark:text-white">{Math.min(filteredCustomers.length, currentPage * ITEMS_PER_PAGE)}</span> of{" "}
              <span className="font-semibold text-slate-800 dark:text-white">{filteredCustomers.length}</span> profiles
            </span>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-2 text-slate-550 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg disabled:opacity-40 transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-4.5 w-4.5" />
              </button>
              {Array.from({ length: totalPages }).map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentPage(idx + 1)}
                  className={`h-7 w-7 text-xs font-bold rounded-lg transition-all duration-150 cursor-pointer
                    ${
                      currentPage === idx + 1
                        ? "bg-indigo-600 text-white shadow-xs"
                        : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700"
                    }
                  `}
                >
                  {idx + 1}
                </button>
              ))}
              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="p-2 text-slate-550 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg disabled:opacity-40 transition-colors cursor-pointer"
              >
                <ChevronRight className="h-4.5 w-4.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* KYC Form Seeding / Verify Modal */}
      {isKycModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white dark:bg-slate-800 w-full max-w-lg rounded-2xl border border-slate-100 dark:border-slate-750 shadow-2xl overflow-hidden transform scale-100 transition-all">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 flex items-center gap-2.5">
              <Fingerprint className="h-5.5 w-5.5 text-indigo-650 dark:text-indigo-400 animate-pulse" />
              <div>
                <h3 className="text-md font-bold text-slate-900 dark:text-white">KYC Verification Form</h3>
                <p className="text-xxs text-slate-455 mt-0.5">Editing: {editingCustomer?.fullName}</p>
              </div>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleKycFormSubmit}>
              <div className="p-6 space-y-4">
                {/* ID Proof Type */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Proof of Identity Type</label>
                  <select
                    value={kycForm.kycIdType}
                    onChange={(e) => setKycForm({ ...kycForm, kycIdType: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-205 dark:border-slate-700 rounded-xl text-sm focus:outline-hidden dark:text-slate-100"
                  >
                    <option value="Aadhaar">Aadhaar Card</option>
                    <option value="PAN">PAN Card</option>
                    <option value="Passport">Passport</option>
                    <option value="Voter ID">Voter ID Card</option>
                  </select>
                </div>

                {/* Doc ID Number */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Identity Document Number</label>
                  <input
                    type="text"
                    value={kycForm.kycDocNumber}
                    onChange={(e) => setKycForm({ ...kycForm, kycDocNumber: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-205 dark:border-slate-700 rounded-xl text-sm focus:outline-hidden dark:text-slate-100"
                    placeholder="E.g. Aadhaar/PAN Card No."
                  />
                </div>

                {/* Verified By */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Verification Officer Name / ID</label>
                  <input
                    type="text"
                    value={kycForm.kycVerifiedBy}
                    onChange={(e) => setKycForm({ ...kycForm, kycVerifiedBy: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-205 dark:border-slate-700 rounded-xl text-sm focus:outline-hidden dark:text-slate-100"
                    placeholder="Enter officer details"
                  />
                </div>

                {/* Verify Date */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Verification Process Date</label>
                  <input
                    type="date"
                    value={kycForm.kycVerifyDate}
                    onChange={(e) => setKycForm({ ...kycForm, kycVerifyDate: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-205 dark:border-slate-700 rounded-xl text-sm focus:outline-hidden dark:text-slate-100"
                  />
                </div>

                {/* KYC status selection */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Verification Status</label>
                  <select
                    value={kycForm.kycStatus}
                    onChange={(e) => setKycForm({ ...kycForm, kycStatus: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-205 dark:border-slate-700 rounded-xl text-sm focus:outline-hidden dark:text-slate-100"
                  >
                    <option value="Completed">Verified / Completed</option>
                    <option value="Pending">Awaiting / Pending</option>
                    <option value="Failed">Rejected / Failed</option>
                  </select>
                </div>

                {/* Verification remarks */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Verification Remarks</label>
                  <textarea
                    rows={2}
                    value={kycForm.kycRemarks}
                    onChange={(e) => setKycForm({ ...kycForm, kycRemarks: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-205 dark:border-slate-700 rounded-xl text-sm focus:outline-hidden dark:text-slate-100"
                    placeholder="Comments regarding document match, photo match etc."
                  />
                </div>
              </div>

              {/* Modal Actions */}
              <div className="px-6 py-4 bg-slate-50/50 dark:bg-slate-800/40 border-t border-slate-150 dark:border-slate-700 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setIsKycModalOpen(false);
                    setEditingCustomer(null);
                  }}
                  className="px-4 py-2 text-xs font-semibold rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-750 transition-colors border border-slate-200 dark:border-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 transition-colors shadow-md cursor-pointer"
                >
                  Save Verification
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setCustomerToDelete(null);
        }}
        onConfirm={handleDeleteConfirm}
        title="Confirm Customer Deletion"
        message={`Are you sure you want to delete the customer profile for "${customerToDelete?.fullName}"? This action is permanent and cannot be undone.`}
        confirmText="Confirm Delete"
      />

      {/* Full Customer Data Modal */}
      <CustomerDetailsModal
        isOpen={!!viewModalCustomer}
        onClose={() => setViewModalCustomer(null)}
        customer={viewModalCustomer}
        onEdit={(id) => navigate(`/customers/edit/${id}`)}
      />
    </div>
  );
}
