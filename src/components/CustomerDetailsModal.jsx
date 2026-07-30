import { X, User, Fingerprint, Link as LinkIcon, MapPin, CreditCard, Calendar, ShieldCheck, Mail, Phone, Hash, FileText } from "lucide-react";

export default function CustomerDetailsModal({ isOpen, onClose, customer, onEdit }) {
  if (!isOpen || !customer) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto animate-fade-in">
      <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-2xl max-w-3xl w-full overflow-hidden transition-all my-8">
        
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 p-6 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="h-16 w-16 rounded-2xl bg-gradient-to-tr from-indigo-400 to-purple-400 flex items-center justify-center text-white text-2xl font-black shadow-lg shrink-0">
              {customer.fullName.charAt(0)}
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-2xl font-black tracking-tight">{customer.fullName}</h2>
                <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-white/15 text-indigo-100 border border-white/20">
                  Acc: {customer.accountNumber}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs text-indigo-200">
                <span className="flex items-center gap-1"><Mail className="h-3.5 w-3.5" />{customer.email}</span>
                <span className="flex items-center gap-1"><Phone className="h-3.5 w-3.5" />{customer.phone}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Content Body */}
        <div className="p-6 md:p-8 space-y-6 max-h-[70vh] overflow-y-auto">

          {/* Section 1: Identity & Status Overview Badges */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* KYC Status Badge Box */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400">
                  <Fingerprint className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase">KYC Status</p>
                  <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                    {customer.kycStatus || "Pending"}
                  </p>
                </div>
              </div>
              <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                customer.kycStatus === "Completed"
                  ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400"
                  : "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-400"
              }`}>
                {customer.kycStatus === "Completed" ? "Verified" : "Pending"}
              </span>
            </div>

            {/* NPCI Status Badge Box */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400">
                  <LinkIcon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase">NPCI Mapping</p>
                  <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                    {customer.npciStatus || "Not Linked"}
                  </p>
                </div>
              </div>
              <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                customer.npciStatus === "Linked"
                  ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400"
                  : "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-400"
              }`}>
                {customer.npciStatus === "Linked" ? "Seeded" : "Not Seeded"}
              </span>
            </div>
          </div>

          {/* Section 2: Full Customer Information Grid */}
          <div className="space-y-4">
            <h3 className="text-sm font-black uppercase tracking-wider text-slate-400 flex items-center gap-2 border-b border-slate-100 dark:border-slate-700 pb-2">
              <User className="h-4 w-4 text-indigo-500" />
              Personal & Contact Details
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs">
              <div>
                <p className="text-slate-400 font-semibold">Full Name</p>
                <p className="font-bold text-slate-900 dark:text-white text-sm mt-0.5">{customer.fullName}</p>
              </div>
              <div>
                <p className="text-slate-400 font-semibold">Phone Number</p>
                <p className="font-bold text-slate-900 dark:text-white text-sm mt-0.5">{customer.phone}</p>
              </div>
              <div>
                <p className="text-slate-400 font-semibold">Email Address</p>
                <p className="font-bold text-slate-900 dark:text-white text-sm mt-0.5">{customer.email}</p>
              </div>
              <div>
                <p className="text-slate-400 font-semibold">Date of Birth</p>
                <p className="font-bold text-slate-900 dark:text-white mt-0.5">{customer.dob || "N/A"}</p>
              </div>
              <div>
                <p className="text-slate-400 font-semibold">Gender</p>
                <p className="font-bold text-slate-900 dark:text-white mt-0.5">{customer.gender || "Male"}</p>
              </div>
              <div>
                <p className="text-slate-400 font-semibold">Father/Spouse Name</p>
                <p className="font-bold text-slate-900 dark:text-white mt-0.5">{customer.fatherSpouseName || "N/A"}</p>
              </div>
            </div>
          </div>

          {/* Section 3: Identity & KYC Documents */}
          <div className="space-y-4">
            <h3 className="text-sm font-black uppercase tracking-wider text-slate-400 flex items-center gap-2 border-b border-slate-100 dark:border-slate-700 pb-2">
              <Fingerprint className="h-4 w-4 text-indigo-500" />
              Identity Documents & KYC Verification
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs">
              <div>
                <p className="text-slate-400 font-semibold">Aadhaar UID Number</p>
                <p className="font-bold font-mono text-slate-900 dark:text-white text-sm mt-0.5">
                  {customer.aadhaarNumber || "Not Provided"}
                </p>
              </div>
              <div>
                <p className="text-slate-400 font-semibold">PAN Card Number</p>
                <p className="font-bold font-mono text-slate-900 dark:text-white text-sm mt-0.5">
                  {customer.panNumber || "Not Provided"}
                </p>
              </div>
              <div>
                <p className="text-slate-400 font-semibold">Document Proof Type</p>
                <p className="font-bold text-slate-900 dark:text-white mt-0.5">{customer.kycIdType || "Aadhaar"}</p>
              </div>
              <div>
                <p className="text-slate-400 font-semibold">Verification Officer</p>
                <p className="font-bold text-slate-900 dark:text-white mt-0.5">{customer.kycVerifiedBy || "Admin"}</p>
              </div>
              <div>
                <p className="text-slate-400 font-semibold">Verification Date</p>
                <p className="font-bold text-slate-900 dark:text-white mt-0.5">{customer.kycVerifyDate || "N/A"}</p>
              </div>
              <div>
                <p className="text-slate-400 font-semibold">Remarks</p>
                <p className="font-bold text-slate-900 dark:text-white mt-0.5">{customer.kycRemarks || "Verified"}</p>
              </div>
            </div>
          </div>

          {/* Section 4: NPCI Seeding Parameters */}
          <div className="space-y-4">
            <h3 className="text-sm font-black uppercase tracking-wider text-slate-400 flex items-center gap-2 border-b border-slate-100 dark:border-slate-700 pb-2">
              <LinkIcon className="h-4 w-4 text-emerald-500" />
              NPCI Aadhaar Seeding Metadata
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs">
              <div>
                <p className="text-slate-400 font-semibold">Consent Form Signed</p>
                <p className="font-bold text-slate-900 dark:text-white mt-0.5">{customer.npciConsentSigned || "Yes"}</p>
              </div>
              <div>
                <p className="text-slate-400 font-semibold">Central Mapper Status</p>
                <p className="font-bold text-slate-900 dark:text-white mt-0.5">{customer.npciMapperStatus || "Active"}</p>
              </div>
              <div>
                <p className="text-slate-400 font-semibold">APB Payment Bridge</p>
                <p className="font-bold text-slate-900 dark:text-white mt-0.5">{customer.npciApbStatus || "Enabled"}</p>
              </div>
              <div>
                <p className="text-slate-400 font-semibold">DBT Benefit Transfer</p>
                <p className="font-bold text-slate-900 dark:text-white mt-0.5">{customer.npciDbtStatus || "Active"}</p>
              </div>
              <div>
                <p className="text-slate-400 font-semibold">Seeding Confirmation Date</p>
                <p className="font-bold text-slate-900 dark:text-white mt-0.5">{customer.npciSeedingDate || "N/A"}</p>
              </div>
            </div>
          </div>

          {/* Section 5: Address & Banking */}
          <div className="space-y-4">
            <h3 className="text-sm font-black uppercase tracking-wider text-slate-400 flex items-center gap-2 border-b border-slate-100 dark:border-slate-700 pb-2">
              <MapPin className="h-4 w-4 text-indigo-500" />
              Address & Banking Details
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <p className="text-slate-400 font-semibold">Full Address</p>
                <p className="font-bold text-slate-900 dark:text-white mt-0.5">
                  {customer.address ? `${customer.address}, ${customer.city || ""}, ${customer.state || ""}` : "N/A"}
                </p>
              </div>
              <div>
                <p className="text-slate-400 font-semibold">Bank Branch & IFSC</p>
                <p className="font-bold text-slate-900 dark:text-white mt-0.5">
                  {customer.branchName || "Apex Main Branch"} ({customer.ifscCode || "APEX0123456"})
                </p>
              </div>
            </div>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="bg-slate-50 dark:bg-slate-900/60 p-4 px-6 border-t border-slate-100 dark:border-slate-700/80 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-5 py-2.5 text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors cursor-pointer"
          >
            Close Window
          </button>
          
          {onEdit && (
            <button
              onClick={() => {
                onClose();
                onEdit(customer.id);
              }}
              className="px-5 py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-all shadow-md cursor-pointer"
            >
              Edit Customer Profile
            </button>
          )}
        </div>

      </div>
    </div>
  );
}
