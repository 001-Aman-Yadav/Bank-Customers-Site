import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useCustomers } from "../hooks/useCustomers";
import StatsCard from "../components/StatsCard";
import { StatsCardSkeleton, TableSkeleton } from "../components/SkeletonLoader";
import { 
  Users, 
  UserCheck, 
  UserX, 
  CreditCard, 
  ArrowRight,
  TrendingUp,
  Plus
} from "lucide-react";

export default function Dashboard() {
  const { customers, getStats } = useCustomers();
  const [loading, setLoading] = useState(true);

  // Simulate loading skeleton for premium UX feel
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 600);
    return () => clearTimeout(timer);
  }, []);

  const stats = getStats();

  // Format currency in INR
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(amount);
  };

  // Get 5 most recently created customers
  const recentCustomers = [...customers]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCardSkeleton />
          <StatsCardSkeleton />
          <StatsCardSkeleton />
          <StatsCardSkeleton />
        </div>

        {/* Recent customers Skeleton */}
        <TableSkeleton rows={4} cols={5} />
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
            Welcome back! Here's the performance and metrics overview of your customers.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/customers/add"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-600/20 transition-all duration-200 shrink-0"
          >
            <Plus className="h-4 w-4" />
            Add Customer
          </Link>
        </div>
      </div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total Customers"
          value={stats.totalCustomers}
          icon={Users}
          description="Registered bank clients"
          trend={{ value: "+12.5% MoM", positive: true }}
          type="indigo"
        />
        <StatsCard
          title="Active Customers"
          value={stats.activeCustomers}
          icon={UserCheck}
          description="Accounts in good standing"
          trend={{ value: "+8.3% MoM", positive: true }}
          type="emerald"
        />
        <StatsCard
          title="Blocked Customers"
          value={stats.blockedCustomers}
          icon={UserX}
          description="Suspended or locked status"
          trend={{ value: "-4.2% MoM", positive: false }}
          type="rose"
        />
        <StatsCard
          title="Total Portfolio Balance"
          value={formatCurrency(stats.totalBalance)}
          icon={CreditCard}
          description="Combined client deposits"
          trend={{ value: "+18.9% MoM", positive: true }}
          type="amber"
        />
      </div>

      {/* Main Section */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Recent Customers Table */}
        <div className="xl:col-span-2 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700/50 shadow-md overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-slate-50/50 dark:bg-slate-800/50">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Recent Onboarding
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Latest customers registered in the system
              </p>
            </div>
            <Link
              to="/customers"
              className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-755 dark:hover:text-indigo-305 transition-colors"
            >
              View all
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            {recentCustomers.length === 0 ? (
              <div className="p-8 text-center text-slate-500 dark:text-slate-400">
                No customers found. Click "Add Customer" to get started.
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-700 text-xs font-semibold text-slate-400 uppercase bg-slate-50/30 dark:bg-slate-900/10">
                    <th className="px-6 py-4">Customer Details</th>
                    <th className="px-6 py-4">Account Number</th>
                    <th className="px-6 py-4">Balance</th>
                    <th className="px-6 py-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60">
                  {recentCustomers.map((customer) => (
                    <tr
                      key={customer.id}
                      className="hover:bg-slate-50/55 dark:hover:bg-slate-700/30 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm shrink-0 shadow-sm">
                            {customer.fullName.charAt(0)}
                          </div>
                          <div>
                            <div className="font-semibold text-slate-950 dark:text-white text-sm">
                              {customer.fullName}
                            </div>
                            <div className="text-xs text-slate-400 dark:text-slate-400 mt-0.5">
                              {customer.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-600 dark:text-slate-300 font-mono text-sm">
                        {customer.accountNumber}
                      </td>
                      <td className="px-6 py-4 font-bold text-slate-900 dark:text-white text-sm">
                        {formatCurrency(customer.balance)}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold
                          ${
                            customer.status === "Active"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900/50"
                              : "bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/30 dark:text-rose-400 dark:border-rose-900/50"
                          }
                        `}>
                          <span className={`h-1.5 w-1.5 rounded-full ${customer.status === "Active" ? "bg-emerald-500" : "bg-rose-500"}`} />
                          {customer.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Quick Insights Sidebar */}
        <div className="bg-gradient-to-br from-indigo-900 to-indigo-950 text-white rounded-2xl p-6 shadow-lg border border-indigo-850 flex flex-col justify-between relative overflow-hidden">
          {/* Subtle background glow */}
          <div className="absolute -right-16 -top-16 w-48 h-48 rounded-full bg-indigo-500/20 blur-3xl pointer-events-none" />
          <div className="absolute -left-16 -bottom-16 w-48 h-48 rounded-full bg-purple-500/20 blur-3xl pointer-events-none" />

          <div className="space-y-6 relative z-10">
            <div className="inline-flex p-3 rounded-xl bg-white/10 text-indigo-200">
              <TrendingUp className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold tracking-tight">Apex Bank Analytics</h3>
              <p className="text-sm text-indigo-200/85 mt-2 leading-relaxed">
                Your portfolio balance is healthy and growing. Active clients have increased by 8.3% this month.
              </p>
            </div>

            <div className="pt-4 space-y-3.5">
              <div className="flex justify-between items-center text-sm border-b border-indigo-800 pb-2">
                <span className="text-indigo-200/90">Total Customer Balance</span>
                <span className="font-bold text-white">
                  {formatCurrency(stats.totalBalance)}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm border-b border-indigo-800 pb-2">
                <span className="text-indigo-200/90">System Health Status</span>
                <span className="font-bold text-emerald-400 flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
                  Operational
                </span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-indigo-200/90">Active Account Ratio</span>
                <span className="font-bold text-white">
                  {stats.totalCustomers > 0
                    ? `${Math.round((stats.activeCustomers / stats.totalCustomers) * 100)}%`
                    : "0%"}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-8 relative z-10">
            <Link
              to="/customers"
              className="w-full py-3 px-4 inline-flex justify-center items-center gap-2 rounded-xl bg-white text-indigo-900 font-bold hover:bg-indigo-50 transition-colors text-sm shadow-md"
            >
              Manage Customer Accounts
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
