import { useState, useMemo, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCustomers } from "../hooks/useCustomers";
import { useDebounce } from "../hooks/useDebounce";
import ConfirmModal from "../components/ConfirmModal";
import CustomerDetailsModal from "../components/CustomerDetailsModal";
import {
  Link as LinkIcon,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Search,
  Plus,
  Edit2,
  Trash2,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Users,
  Eye
} from "lucide-react";
import toast from "react-hot-toast";

export default function NpciStatus() {
  const { customers, updateCustomer, deleteCustomer, getStats } = useCustomers();
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState("");
  const [npciFilter, setNpciFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);

  // Full Details Modal State
  const [viewModalCustomer, setViewModalCustomer] = useState(null);

  // Deletion state
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [customerToDelete, setCustomerToDelete] = useState(null);

  // Edit NPCI Modal state
  const [isNpciModalOpen, setIsNpciModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);

  // NPCI Seeding Form state
  const [npciForm, setNpciForm] = useState({
    npciStatus: "Pending",
    npciConsentSigned: "No",
    npciMapperStatus: "Inactive",
    npciApbStatus: "Disabled",
    npciDbtStatus: "Inactive",
    npciSeedingDate: ""
  });

  const ITEMS_PER_PAGE = 6;
  const debouncedSearch = useDebounce(searchTerm, 300);
  const stats = getStats();

  // Reset pagination on filter change
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, npciFilter]);

  // Filtering Logic
  const filteredCustomers = useMemo(() => {
    return customers.filter((c) => {
      const matchesSearch =
        c.fullName.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        (c.aadhaarNumber || "").includes(debouncedSearch) ||
        (c.panNumber || "").toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        c.accountNumber.includes(debouncedSearch);

      const matchesStatus = npciFilter === "All" ? true : c.npciStatus === npciFilter;

      return matchesSearch && matchesStatus;
    });
  }, [customers, debouncedSearch, npciFilter]);

  // Pagination Logic
  const totalPages = Math.max(1, Math.ceil(filteredCustomers.length / ITEMS_PER_PAGE));
  const paginatedCustomers = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredCustomers.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredCustomers, currentPage]);

  const npciLinkedPercent = stats.totalCustomers
    ? Math.round((stats.npciLinked / stats.totalCustomers) * 100)
    : 0;

  // Trigger Edit NPCI Modal
  const openNpciModal = (customer) => {
    setEditingCustomer(customer);
    setNpciForm({
      npciStatus: customer.npciStatus || "Pending",
      npciConsentSigned: customer.npciConsentSigned || "No",
      npciMapperStatus: customer.npciMapperStatus || "Inactive",
      npciApbStatus: customer.npciApbStatus || "Disabled",
      npciDbtStatus: customer.npciDbtStatus || "Inactive",
      npciSeedingDate: customer.npciSeedingDate || new Date().toISOString().split("T")[0]
    });
    setIsNpciModalOpen(true);
  };

  // Submit NPCI mapping form
  const handleNpciFormSubmit = (e) => {
    e.preventDefault();

    if (editingCustomer) {
      updateCustomer(editingCustomer.id, npciForm);
      toast.success(`NPCI Aadhaar mapping updated for ${editingCustomer.fullName}!`);
      setIsNpciModalOpen(false);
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
            NPCI Aadhaar Mapping Panel
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage Aadhaar Seeding in NPCI Central Mapper, configuration of Direct Benefit Transfers (DBT) and APB channels.
          </p>
        </div>
        <Link
          to="/customers/add?mode=npci"
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl text-white bg-indigo-600 hover:bg-indigo-755 shadow-md transition-all duration-200 shrink-0 self-start sm:self-auto cursor-pointer"
        >
          <Plus className="h-4.5 w-4.5" />
          Add Customer
        </Link>
      </div>

      {/* Aggregate Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* All NPCI */}
        <div 
          onClick={() => setNpciFilter("All")}
          className={`bg-white dark:bg-slate-800 rounded-2xl border-l-4 border-indigo-500 p-6 shadow-md cursor-pointer transition-all duration-200 hover:scale-[1.01] ${npciFilter === "All" ? "ring-2 ring-indigo-500/50" : ""}`}
        >
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">ALL NPCI</p>
              <h3 className="text-3xl font-black text-slate-900 dark:text-white">{stats.totalCustomers}</h3>
              <p className="text-xs text-slate-400 dark:text-slate-500">Total registered NPCI records</p>
            </div>
            <div className="p-3 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 rounded-xl">
              <Users className="h-6 w-6" />
            </div>
          </div>
          <div className="mt-3 w-full bg-slate-100 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
            <div className="bg-indigo-500 h-full transition-all duration-550" style={{ width: "100%" }} />
          </div>
        </div>

        {/* Pending */}
        <div 
          onClick={() => setNpciFilter("Pending")}
          className={`bg-white dark:bg-slate-800 rounded-2xl border-l-4 border-amber-500 p-6 shadow-md cursor-pointer transition-all duration-200 hover:scale-[1.01] ${npciFilter === "Pending" ? "ring-2 ring-amber-500/50" : ""}`}
        >
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">NPCI PENDING</p>
              <h3 className="text-3xl font-black text-slate-900 dark:text-white">{stats.npciPending}</h3>
              <p className="text-xs text-slate-400 dark:text-slate-500">Awaiting Central Mapper confirmation</p>
            </div>
            <div className="p-3 bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 rounded-xl">
              <AlertCircle className="h-6 w-6" />
            </div>
          </div>
          <div className="mt-3 w-full bg-slate-100 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
            <div 
              className="bg-amber-500 h-full transition-all duration-550" 
              style={{ width: `${stats.totalCustomers ? Math.round((stats.npciPending / stats.totalCustomers) * 100) : 0}%` }} 
            />
          </div>
        </div>

        {/* Linked / Completed */}
        <div 
          onClick={() => setNpciFilter("Linked")}
          className={`bg-white dark:bg-slate-800 rounded-2xl border-l-4 border-emerald-500 p-6 shadow-md cursor-pointer transition-all duration-200 hover:scale-[1.01] ${npciFilter === "Linked" ? "ring-2 ring-emerald-500/50" : ""}`}
        >
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">NPCI LINKED / COMPLETED</p>
              <h3 className="text-3xl font-black text-slate-900 dark:text-white">{stats.npciLinked}</h3>
              <p className="text-xs text-slate-400 dark:text-slate-500">{npciLinkedPercent}% of total accounts</p>
            </div>
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 rounded-xl">
              <ShieldCheck className="h-6 w-6" />
            </div>
          </div>
          <div className="mt-3 w-full bg-slate-100 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
            <div className="bg-emerald-500 h-full transition-all duration-550" style={{ width: `${npciLinkedPercent}%` }} />
          </div>
        </div>
      </div>

      {/* Toolbar Filter */}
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
            { label: "All NPCI", value: "All", icon: Users },
            { label: "Completed", value: "Linked", icon: CheckCircle2 },
            { label: "Pending", value: "Pending", icon: AlertCircle }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.value}
                onClick={() => setNpciFilter(tab.value)}
                className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-all duration-150 cursor-pointer
                  ${
                    npciFilter === tab.value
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

      {/* NPCI Database Table */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700/50 shadow-md overflow-hidden">
        {filteredCustomers.length === 0 ? (
          <div className="p-12 text-center">
            <LinkIcon className="h-12 w-12 text-slate-350 dark:text-slate-655 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">No NPCI Mapping Found</h3>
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
                  <th className="px-6 py-4">Consent Status</th>
                  <th className="px-6 py-4">Mapper (APB)</th>
                  <th className="px-6 py-4">DBT Transfer</th>
                  <th className="px-6 py-4 text-center">NPCI Status</th>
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
                            A/C: {customer.accountNumber} • Aadhaar: {customer.aadhaarNumber || "Missing"}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Consent status */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold
                        ${
                          customer.npciConsentSigned === "Yes"
                            ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/30 dark:text-indigo-400"
                            : "bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-400"
                        }
                      `}>
                        {customer.npciConsentSigned === "Yes" ? "Consent Signed" : "No Consent"}
                      </span>
                    </td>

                    {/* Mapper Status */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-col">
                        <span className="font-semibold text-slate-800 dark:text-slate-350">
                          Mapper: {customer.npciMapperStatus || "Inactive"}
                        </span>
                        <span className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                          APB: {customer.npciApbStatus || "Disabled"}
                        </span>
                      </div>
                    </td>

                    {/* DBT Status */}
                    <td className="px-6 py-4 whitespace-nowrap font-medium">
                      <span className={customer.npciDbtStatus === "Active" ? "text-emerald-600 dark:text-emerald-400" : "text-slate-455 dark:text-slate-500"}>
                        DBT: {customer.npciDbtStatus || "Inactive"}
                      </span>
                    </td>

                    {/* NPCI status badge */}
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <span className={`inline-flex items-center gap-1.2 px-2.5 py-1 rounded-full text-xs font-bold
                        ${
                          customer.npciStatus === "Linked"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900/50"
                            : customer.npciStatus === "Not Linked"
                            ? "bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/30 dark:text-rose-400 dark:border-rose-900/50"
                            : "bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-900/50"
                        }
                      `}>
                        <span className={`h-1.5 w-1.5 rounded-full 
                          ${customer.npciStatus === "Linked" ? "bg-emerald-500" : customer.npciStatus === "Not Linked" ? "bg-rose-500" : "bg-amber-500"}`} 
                        />
                        {customer.npciStatus || "Pending"}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className="flex justify-end items-center gap-2">
                        {/* View Full Customer Details */}
                        <button
                          onClick={() => setViewModalCustomer(customer)}
                          className="p-1.5 rounded-lg text-emerald-600 bg-emerald-50 hover:bg-emerald-100 dark:text-emerald-400 dark:bg-emerald-950/40 dark:hover:bg-emerald-900/50 transition-colors cursor-pointer"
                          title="View Full Customer Data"
                        >
                          <Eye className="h-4.5 w-4.5" />
                        </button>
                        {/* Seeding Form Modal Action */}
                        <button
                          onClick={() => openNpciModal(customer)}
                          className="px-2.5 py-1.5 inline-flex items-center gap-1 text-xs font-bold rounded-lg text-indigo-650 bg-indigo-50 hover:bg-indigo-100 dark:text-indigo-400 dark:bg-indigo-950/20 dark:hover:bg-indigo-900/30 transition-all border border-indigo-200/50 dark:border-indigo-900/50 cursor-pointer"
                          title="Fill NPCI Seeding Form"
                        >
                          <ClipboardList className="h-3.5 w-3.5" />
                          Seed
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
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-650 hover:bg-rose-50 dark:text-slate-455 dark:hover:text-rose-450 dark:hover:bg-slate-700/60 transition-colors cursor-pointer"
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

      {/* NPCI Seeding Edit Modal */}
      {isNpciModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white dark:bg-slate-800 w-full max-w-lg rounded-2xl border border-slate-100 dark:border-slate-750 shadow-2xl overflow-hidden transform scale-100 transition-all">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 flex items-center gap-2.5">
              <LinkIcon className="h-5.5 w-5.5 text-indigo-650 dark:text-indigo-400 animate-pulse" />
              <div>
                <h3 className="text-md font-bold text-slate-900 dark:text-white">NPCI Aadhaar Seeding Form</h3>
                <p className="text-xxs text-slate-455 mt-0.5">Editing Seeding: {editingCustomer?.fullName}</p>
              </div>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleNpciFormSubmit}>
              <div className="p-6 space-y-4">
                {/* Consent Signed status */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Consent Form Signed?</label>
                  <select
                    value={npciForm.npciConsentSigned}
                    onChange={(e) => setNpciForm({ ...npciForm, npciConsentSigned: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-205 dark:border-slate-700 rounded-xl text-sm focus:outline-hidden dark:text-slate-100"
                  >
                    <option value="Yes">Yes (Consent Form Saved)</option>
                    <option value="No">No</option>
                  </select>
                </div>

                {/* Mapper status */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">NPCI Mapper Registry Status</label>
                  <select
                    value={npciForm.npciMapperStatus}
                    onChange={(e) => setNpciForm({ ...npciForm, npciMapperStatus: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-205 dark:border-slate-700 rounded-xl text-sm focus:outline-hidden dark:text-slate-100"
                  >
                    <option value="Active">Active (Aadhaar Seeding Active)</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>

                {/* APB Channel Status */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Aadhaar Payment Bridge (APB) Channel</label>
                  <select
                    value={npciForm.npciApbStatus}
                    onChange={(e) => setNpciForm({ ...npciForm, npciApbStatus: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-205 dark:border-slate-700 rounded-xl text-sm focus:outline-hidden dark:text-slate-100"
                  >
                    <option value="Enabled">Enabled (Direct Transfers Allowed)</option>
                    <option value="Disabled">Disabled</option>
                  </select>
                </div>

                {/* DBT Benefit Status */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Direct Benefit Transfer (DBT) Status</label>
                  <select
                    value={npciForm.npciDbtStatus}
                    onChange={(e) => setNpciForm({ ...npciForm, npciDbtStatus: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-205 dark:border-slate-700 rounded-xl text-sm focus:outline-hidden dark:text-slate-100"
                  >
                    <option value="Active">Active (Receiving DBT payments)</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>

                {/* Seeding Date */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Registry Seeding Date</label>
                  <input
                    type="date"
                    value={npciForm.npciSeedingDate}
                    onChange={(e) => setNpciForm({ ...npciForm, npciSeedingDate: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-205 dark:border-slate-700 rounded-xl text-sm focus:outline-hidden dark:text-slate-100"
                  />
                </div>

                {/* Combined NPCI Status */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">NPCI Overall Status</label>
                  <select
                    value={npciForm.npciStatus}
                    onChange={(e) => setNpciForm({ ...npciForm, npciStatus: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-205 dark:border-slate-700 rounded-xl text-sm focus:outline-hidden dark:text-slate-100"
                  >
                    <option value="Linked">Linked</option>
                    <option value="Not Linked">Not Linked</option>
                    <option value="Pending">Pending Validation</option>
                  </select>
                </div>
              </div>

              {/* Modal Actions */}
              <div className="px-6 py-4 bg-slate-50/50 dark:bg-slate-800/40 border-t border-slate-150 dark:border-slate-700 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setIsNpciModalOpen(false);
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
                  Save Seeding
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
