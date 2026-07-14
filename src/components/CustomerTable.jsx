import { Edit2, Trash2, Eye } from "lucide-react";

export default function CustomerTable({ customers, onEdit, onDelete, formatCurrency }) {
  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/10 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">
            <th className="px-6 py-4">Name</th>
            <th className="px-6 py-4">Email</th>
            <th className="px-6 py-4">Account Number</th>
            <th className="px-6 py-4 text-right">Balance</th>
            <th className="px-6 py-4 text-center">Status</th>
            <th className="px-6 py-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-150 dark:divide-slate-700/60">
          {customers.map((customer) => (
            <tr
              key={customer.id}
              className="hover:bg-slate-55/40 dark:hover:bg-slate-700/20 transition-all duration-150 group"
            >
              {/* Name (with initial badge) */}
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm shadow-sm shrink-0">
                    {customer.fullName.charAt(0)}
                  </div>
                  <div>
                    <span className="font-semibold text-slate-900 dark:text-white block text-sm">
                      {customer.fullName}
                    </span>
                    <span className="text-xs text-slate-400 dark:text-slate-500 lg:hidden">
                      {customer.phone}
                    </span>
                  </div>
                </div>
              </td>

              {/* Email */}
              <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 dark:text-slate-350">
                <div className="flex flex-col">
                  <span>{customer.email}</span>
                  <span className="text-xs text-slate-400 dark:text-slate-500 hidden lg:inline">
                    {customer.phone}
                  </span>
                </div>
              </td>

              {/* Account Number */}
              <td className="px-6 py-4 whitespace-nowrap font-mono text-sm text-slate-550 dark:text-slate-350">
                {customer.accountNumber}
              </td>

              {/* Balance */}
              <td className="px-6 py-4 whitespace-nowrap text-right font-bold text-slate-900 dark:text-white text-sm">
                {formatCurrency(customer.balance)}
              </td>

              {/* Status */}
              <td className="px-6 py-4 whitespace-nowrap text-center">
                <span className={`inline-flex items-center gap-1.2 px-2.5 py-1 rounded-full text-xs font-bold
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

              {/* Actions */}
              <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                <div className="flex justify-end items-center gap-2">
                  <button
                    onClick={() => onEdit(customer.id)}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-650 hover:bg-indigo-50 dark:text-slate-400 dark:hover:text-indigo-400 dark:hover:bg-slate-700/60 transition-colors"
                    title="Edit Customer"
                  >
                    <Edit2 className="h-4.5 w-4.5" />
                  </button>
                  <button
                    onClick={() => onDelete(customer.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-650 hover:bg-rose-50 dark:text-slate-450 dark:hover:text-rose-400 dark:hover:bg-slate-700/60 transition-colors"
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
  );
}
