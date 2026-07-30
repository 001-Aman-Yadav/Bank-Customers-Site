import { Edit2, Trash2, Fingerprint, Link as LinkIcon, MapPin } from "lucide-react";

export default function CustomerTable({ customers, onEdit, onDelete }) {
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

  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/10 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">
            <th className="px-6 py-4">Customer Details</th>
            <th className="px-6 py-4">Account No.</th>
            <th className="px-6 py-4">Purpose / Section ("Kaam")</th>
            <th className="px-6 py-4 text-center">KYC Status</th>
            <th className="px-6 py-4 text-center">NPCI Status</th>
            <th className="px-6 py-4">Address</th>
            <th className="px-6 py-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-150 dark:divide-slate-700/60">
          {customers.map((customer) => {
            const purpose = getCustomerPurpose(customer);
            const PurposeIcon = purpose.icon;

            return (
              <tr
                key={customer.id}
                className="hover:bg-slate-55/40 dark:hover:bg-slate-700/20 transition-all duration-150 group"
              >
                {/* Customer Details */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm shadow-sm shrink-0">
                      {customer.fullName.charAt(0)}
                    </div>
                    <div>
                      <span className="font-bold text-slate-900 dark:text-white block text-sm">
                        {customer.fullName}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400 block">
                        {customer.phone}
                      </span>
                      <span className="text-[11px] text-slate-400 dark:text-slate-500 block">
                        {customer.email}
                      </span>
                    </div>
                  </div>
                </td>

                {/* Account Number */}
                <td className="px-6 py-4 whitespace-nowrap font-mono text-sm text-slate-700 dark:text-slate-300 font-semibold">
                  {customer.accountNumber}
                </td>

                {/* Purpose / Section Badge */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold border ${purpose.className}`}>
                    <PurposeIcon className="h-3.5 w-3.5" />
                    {purpose.label}
                  </span>
                </td>

                {/* KYC Status */}
                <td className="px-6 py-4 whitespace-nowrap text-center">
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
                    customer.kycStatus === "Completed"
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400"
                      : customer.kycStatus === "Pending"
                      ? "bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/30 dark:text-amber-400"
                      : "bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/30 dark:text-rose-400"
                  }`}>
                    {customer.kycStatus || "Pending"}
                  </span>
                </td>

                {/* NPCI Status */}
                <td className="px-6 py-4 whitespace-nowrap text-center">
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
                    customer.npciStatus === "Linked"
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400"
                      : customer.npciStatus === "Pending"
                      ? "bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/30 dark:text-amber-400"
                      : "bg-slate-100 text-slate-600 border border-slate-200 dark:bg-slate-800 dark:text-slate-400"
                  }`}>
                    {customer.npciStatus || "Not Linked"}
                  </span>
                </td>

                {/* Address */}
                <td className="px-6 py-4 text-xs text-slate-600 dark:text-slate-350 max-w-xs truncate">
                  <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-indigo-500" />
                    <span>
                      {customer.address
                        ? `${customer.address}, ${customer.city || ""}`
                        : "N/A"}
                    </span>
                  </div>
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
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
