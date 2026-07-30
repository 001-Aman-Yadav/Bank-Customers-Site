import { useState, useEffect, useMemo } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useCustomers } from "../hooks/useCustomers";
import { useDebounce } from "../hooks/useDebounce";
import CustomerTable from "../components/CustomerTable";
import ConfirmModal from "../components/ConfirmModal";
import { TableSkeleton } from "../components/SkeletonLoader";
import {
  Search,
  Plus,
  ChevronLeft,
  ChevronRight,
  Filter,
  UserCheck,
  AlertCircle,
  Users
} from "lucide-react";
import toast from "react-hot-toast";

const ITEMS_PER_PAGE = 8;

export default function CustomerList() {
  const { customers, deleteCustomer } = useCustomers();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  
  const initialFilter = searchParams.get("filter") || "All";
  const [statusFilter, setStatusFilter] = useState(initialFilter); 
  const [currentPage, setCurrentPage] = useState(1);

  // Modal deletion state
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [customerToDelete, setCustomerToDelete] = useState(null);

  // Debounce the search term to avoid laggy filtering
  const debouncedSearch = useDebounce(searchTerm, 300);

  // Simulate loading skeleton for list transition
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 400);
    return () => clearTimeout(timer);
  }, []);

  // Sync state if query param changes
  useEffect(() => {
    const filterFromUrl = searchParams.get("filter");
    if (filterFromUrl) {
      setStatusFilter(filterFromUrl);
    }
  }, [searchParams]);

  // Filter and search logic
  const filteredCustomers = useMemo(() => {
    return customers.filter((customer) => {
      const matchesSearch =
        customer.fullName.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        customer.email.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        customer.accountNumber.includes(debouncedSearch) ||
        customer.phone.includes(debouncedSearch) ||
        (customer.address || "").toLowerCase().includes(debouncedSearch.toLowerCase());

      let matchesStatus = true;
      if (statusFilter === "Completed") {
        matchesStatus = customer.kycStatus === "Completed" || customer.npciStatus === "Linked";
      } else if (statusFilter === "Pending") {
        matchesStatus = customer.kycStatus === "Pending" || customer.npciStatus === "Pending";
      }

      return matchesSearch && matchesStatus;
    });
  }, [customers, debouncedSearch, statusFilter]);

  // Pagination calculations
  const totalPages = Math.max(1, Math.ceil(filteredCustomers.length / ITEMS_PER_PAGE));
  
  // Reset page to 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, statusFilter]);

  const paginatedCustomers = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredCustomers.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredCustomers, currentPage]);

  const handleEdit = (id) => {
    navigate(`/customers/edit/${id}`);
  };

  const handleDeleteTrigger = (id) => {
    const target = customers.find((c) => c.id === id);
    if (target) {
      setCustomerToDelete(target);
      setIsDeleteModalOpen(true);
    }
  };

  const handleDeleteConfirm = () => {
    if (customerToDelete) {
      deleteCustomer(customerToDelete.id);
      toast.success(`Customer "${customerToDelete.fullName}" deleted successfully.`);
      setCustomerToDelete(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="flex justify-between items-center">
          <div className="space-y-2">
            <div className="h-8 w-48 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
            <div className="h-4 w-64 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
          </div>
        </div>
        <TableSkeleton rows={ITEMS_PER_PAGE} cols={6} />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            All Registered Customers Data
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Complete master database of all customers with address and section purpose ("kaam").
          </p>
        </div>
        <Link
          to="/customers/add"
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-600/20 transition-all duration-200 shrink-0 self-start sm:self-auto cursor-pointer font-bold"
        >
          <Plus className="h-4.5 w-4.5" />
          Add Customer
        </Link>
      </div>

      {/* Filters Toolbar */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-700/50 shadow-sm">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by name, phone, account, address..."
            className="w-full pl-11 pr-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 transition-all"
          />
        </div>

        {/* Status Filters */}
        <div className="flex gap-1 bg-slate-50 dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-700/80">
          {[
            { label: "All Customers", value: "All", icon: Users },
            { label: "Completed", value: "Completed", icon: UserCheck },
            { label: "Pending", value: "Pending", icon: AlertCircle },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.value}
                onClick={() => setStatusFilter(tab.value)}
                className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg transition-all duration-150 cursor-pointer
                  ${
                    statusFilter === tab.value
                      ? "bg-white dark:bg-slate-800 text-indigo-650 dark:text-indigo-400 shadow-sm border border-slate-200/50 dark:border-slate-700"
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

      {/* Main Database Table Card */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700/50 shadow-md overflow-hidden">
        {filteredCustomers.length === 0 ? (
          <div className="p-12 text-center">
            <Users className="h-12 w-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              No Customers Found
            </h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1 max-w-sm mx-auto">
              We couldn't find any results matching "{searchTerm}". Try checking for spelling errors or adjusting the status filter.
            </p>
          </div>
        ) : (
          <>
            <CustomerTable
              customers={paginatedCustomers}
              onEdit={handleEdit}
              onDelete={handleDeleteTrigger}
              formatCurrency={formatCurrency}
            />

            {/* Pagination Panel */}
            <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-700 flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-50/20 dark:bg-slate-800/40">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Showing <span className="font-semibold text-slate-800 dark:text-white">{Math.min(filteredCustomers.length, (currentPage - 1) * ITEMS_PER_PAGE + 1)}</span> to{" "}
                <span className="font-semibold text-slate-800 dark:text-white">{Math.min(filteredCustomers.length, currentPage * ITEMS_PER_PAGE)}</span> of{" "}
                <span className="font-semibold text-slate-800 dark:text-white">{filteredCustomers.length}</span> customers
              </span>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg disabled:opacity-40 disabled:hover:bg-transparent transition-colors"
                  aria-label="Previous page"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>

                {Array.from({ length: totalPages }).map((_, idx) => {
                  const pageNum = idx + 1;
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      className={`h-8 w-8 text-xs font-bold rounded-lg border transition-all duration-150 cursor-pointer
                        ${
                          currentPage === pageNum
                            ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                            : "bg-white dark:bg-slate-800 text-slate-655 dark:text-slate-350 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700"
                        }
                      `}
                    >
                      {pageNum}
                    </button>
                  );
                })}

                <button
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg disabled:opacity-40 disabled:hover:bg-transparent transition-colors"
                  aria-label="Next page"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Delete confirmation Modal */}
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
    </div>
  );
}
