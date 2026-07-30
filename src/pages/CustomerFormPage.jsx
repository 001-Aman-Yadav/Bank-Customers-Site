import { useEffect, useState } from "react";
import { useParams, useNavigate, useSearchParams, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { customerSchema } from "../utils/validation";
import { useCustomers } from "../hooks/useCustomers";
import { 
  ArrowLeft, 
  User, 
  Fingerprint, 
  MapPin, 
  AlertCircle,
  Link as LinkIcon,
  CheckCircle2,
  CreditCard
} from "lucide-react";
import toast from "react-hot-toast";

export default function CustomerFormPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { addCustomer, updateCustomer, getCustomerById } = useCustomers();
  
  const modeParam = searchParams.get("mode");
  const showSectionChooser = !modeParam; // Only show chooser card when opened from Dashboard (no mode param)

  const [targetSection, setTargetSection] = useState(
    modeParam === "npci" ? "npci" : "kyc"
  );

  const isEditMode = !!id;

  const generateRandomAccount = () => {
    return Math.floor(1000000000 + Math.random() * 9000000000).toString();
  };

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(customerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      accountNumber: isEditMode ? "" : generateRandomAccount(),
      balance: "",
      status: "Active",
      dob: "",
      gender: "Male",
      fatherSpouseName: "",
      motherName: "",
      panNumber: "",
      aadhaarNumber: "",
      kycStatus: "Completed",
      npciStatus: "Linked",
      // KYC subfields
      kycIdType: "Aadhaar",
      kycDocNumber: "",
      kycVerifiedBy: "Admin",
      kycVerifyDate: new Date().toISOString().split("T")[0],
      kycRemarks: "",
      // NPCI subfields
      npciConsentSigned: "Yes",
      npciMapperStatus: "Active",
      npciApbStatus: "Enabled",
      npciDbtStatus: "Active",
      npciSeedingDate: new Date().toISOString().split("T")[0],
      address: "",
      city: "",
      state: "",
      pinCode: "",
      accountType: "Savings",
      branchName: "Apex Main Branch",
      ifscCode: "APEX0123456",
      nomineeName: "",
      nomineeRelation: "",
    },
  });

  // Pre-fill form if in Edit Mode
  useEffect(() => {
    if (isEditMode) {
      const customer = getCustomerById(id);
      if (customer) {
        if (customer.npciStatus === "Linked" || customer.npciConsentSigned === "Yes") {
          setTargetSection("npci");
        } else {
          setTargetSection("kyc");
        }

        reset({
          fullName: customer.fullName,
          email: customer.email,
          phone: customer.phone,
          accountNumber: customer.accountNumber,
          balance: customer.balance ? customer.balance.toString() : "",
          status: customer.status || "Active",
          dob: customer.dob || "",
          gender: customer.gender || "Male",
          fatherSpouseName: customer.fatherSpouseName || "",
          motherName: customer.motherName || "",
          panNumber: customer.panNumber || "",
          aadhaarNumber: customer.aadhaarNumber || "",
          kycStatus: customer.kycStatus || "Completed",
          npciStatus: customer.npciStatus || "Linked",
          kycIdType: customer.kycIdType || "Aadhaar",
          kycDocNumber: customer.kycDocNumber || "",
          kycVerifiedBy: customer.kycVerifiedBy || "Admin",
          kycVerifyDate: customer.kycVerifyDate || new Date().toISOString().split("T")[0],
          kycRemarks: customer.kycRemarks || "",
          npciConsentSigned: customer.npciConsentSigned || "Yes",
          npciMapperStatus: customer.npciMapperStatus || "Active",
          npciApbStatus: customer.npciApbStatus || "Enabled",
          npciDbtStatus: customer.npciDbtStatus || "Active",
          npciSeedingDate: customer.npciSeedingDate || new Date().toISOString().split("T")[0],
          address: customer.address || "",
          city: customer.city || "",
          state: customer.state || "",
          pinCode: customer.pinCode || "",
          accountType: customer.accountType || "Savings",
          branchName: customer.branchName || "Apex Main Branch",
          ifscCode: customer.ifscCode || "APEX0123456",
          nomineeName: customer.nomineeName || "",
          nomineeRelation: customer.nomineeRelation || "",
        });
      } else {
        toast.error("Customer profile not found.");
        navigate("/");
      }
    }
  }, [id, isEditMode, getCustomerById, reset, navigate]);

  const handleSave = async (data, chosenTarget) => {
    try {
      const isNpci = chosenTarget === "npci";

      const customerPayload = {
        ...data,
        kycStatus: isNpci ? (data.kycStatus || "Pending") : (data.kycStatus || "Completed"),
        npciStatus: isNpci ? (data.npciStatus || "Linked") : (data.npciStatus || "Pending"),
        npciConsentSigned: isNpci ? "Yes" : (data.npciConsentSigned || "Yes"),
        npciMapperStatus: isNpci ? "Active" : (data.npciMapperStatus || "Active"),
      };

      if (isEditMode) {
        updateCustomer(id, customerPayload);
        if (isNpci) {
          toast.success("Customer profile updated in NPCI Section!");
          navigate("/npci-status");
        } else {
          toast.success("Customer profile updated in KYC Section!");
          navigate("/kyc-status");
        }
      } else {
        addCustomer(customerPayload);
        if (isNpci) {
          toast.success("New customer added to NPCI Section!");
          navigate("/npci-status");
        } else {
          toast.success("New customer added to KYC Section!");
          navigate("/kyc-status");
        }
      }
    } catch (error) {
      console.error(error);
      toast.error("An error occurred while saving customer.");
    }
  };

  const backLink = modeParam === "npci" ? "/npci-status" : modeParam === "kyc" ? "/kyc-status" : "/";
  const backLabel = modeParam === "npci" ? "Back to NPCI Panel" : modeParam === "kyc" ? "Back to KYC Panel" : "Back to Dashboard";

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in pb-12">
      {/* Header */}
      <div className="space-y-4">
        <Link
          to={backLink}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          {backLabel}
        </Link>
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {isEditMode 
              ? "Edit Customer Details" 
              : modeParam === "kyc"
              ? "Add Customer for KYC Verification"
              : modeParam === "npci"
              ? "Add Customer for NPCI Mapping"
              : "Add New Customer"}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {modeParam === "kyc"
              ? "Register customer directly into the KYC Verification database."
              : modeParam === "npci"
              ? "Register customer directly into the NPCI Aadhaar Mapping database."
              : "Fill customer details and select which section (KYC or NPCI) this customer belongs to."}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit((data) => handleSave(data, targetSection))} className="space-y-8">
        {/* CARD 1: Customer Personal Details */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700/50 shadow-md p-6 md:p-8 space-y-6">
          <div className="border-b border-slate-100 dark:border-slate-700 pb-3 flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400">
              <User className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Customer Personal Details
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Essential identity & contact information
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Full Name */}
            <div className="space-y-1.5">
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-350">
                Full Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                {...register("fullName")}
                className={`w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-slate-100 placeholder-slate-400 transition-all ${
                  errors.fullName ? "border-rose-500" : "border-slate-200 dark:border-slate-700/80"
                }`}
                placeholder="E.g. Aarav Sharma"
              />
              {errors.fullName && (
                <p className="text-xs text-rose-500 flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />
                  {errors.fullName.message}
                </p>
              )}
            </div>

            {/* Mobile Number */}
            <div className="space-y-1.5">
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-350">
                Mobile Phone Number <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                {...register("phone")}
                maxLength={10}
                className={`w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-slate-100 placeholder-slate-400 transition-all ${
                  errors.phone ? "border-rose-500" : "border-slate-200 dark:border-slate-700/80"
                }`}
                placeholder="10-digit mobile number"
              />
              {errors.phone && (
                <p className="text-xs text-rose-500 flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />
                  {errors.phone.message}
                </p>
              )}
            </div>

            {/* Email Address */}
            <div className="space-y-1.5">
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-350">
                Email Address <span className="text-rose-500">*</span>
              </label>
              <input
                type="email"
                {...register("email")}
                className={`w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-slate-100 placeholder-slate-400 transition-all ${
                  errors.email ? "border-rose-500" : "border-slate-200 dark:border-slate-700/80"
                }`}
                placeholder="client@example.com"
              />
              {errors.email && (
                <p className="text-xs text-rose-500 flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Account Number */}
            <div className="space-y-1.5">
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-350">
                Bank Account Number <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                {...register("accountNumber")}
                className={`w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border rounded-xl font-mono text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-slate-100 transition-all ${
                  errors.accountNumber ? "border-rose-500" : "border-slate-200 dark:border-slate-700/80"
                }`}
              />
            </div>

            {/* Address */}
            <div className="space-y-1.5 md:col-span-2">
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-350">
                Full Address
              </label>
              <input
                type="text"
                {...register("address")}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-slate-100 placeholder-slate-400 transition-all"
                placeholder="House No, Street, Landmark..."
              />
            </div>
          </div>
        </div>

        {/* CARD 2: Field / Section Selection (ONLY shown when opened from Dashboard, hidden on KYC & NPCI pages) */}
        {showSectionChooser && (
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700/50 shadow-md p-6 md:p-8 space-y-6">
            <div className="border-b border-slate-100 dark:border-slate-700 pb-3 flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400">
                <CreditCard className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Step 2: Select Section to Add Customer Into
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Choose whether this customer is registered for KYC Verification or NPCI Aadhaar Mapping.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Choice A: KYC Section */}
              <div
                onClick={() => setTargetSection("kyc")}
                className={`p-5 rounded-2xl border-2 cursor-pointer transition-all duration-200 flex items-start gap-4 ${
                  targetSection === "kyc"
                    ? "border-indigo-600 bg-indigo-50/40 dark:bg-indigo-950/20 shadow-md"
                    : "border-slate-200 dark:border-slate-700 hover:border-indigo-300"
                }`}
              >
                <div className={`p-3 rounded-xl ${targetSection === "kyc" ? "bg-indigo-600 text-white" : "bg-slate-100 dark:bg-slate-700 text-slate-600"}`}>
                  <Fingerprint className="h-6 w-6" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-slate-900 dark:text-white text-base">KYC Verification Section</h3>
                    {targetSection === "kyc" && <CheckCircle2 className="h-4 w-4 text-indigo-600" />}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    Add customer to KYC Verification database and Aadhaar/PAN identity records.
                  </p>
                </div>
              </div>

              {/* Choice B: NPCI Section */}
              <div
                onClick={() => setTargetSection("npci")}
                className={`p-5 rounded-2xl border-2 cursor-pointer transition-all duration-200 flex items-start gap-4 ${
                  targetSection === "npci"
                    ? "border-emerald-600 bg-emerald-50/40 dark:bg-emerald-950/20 shadow-md"
                    : "border-slate-200 dark:border-slate-700 hover:border-emerald-300"
                }`}
              >
                <div className={`p-3 rounded-xl ${targetSection === "npci" ? "bg-emerald-600 text-white" : "bg-slate-100 dark:bg-slate-700 text-slate-600"}`}>
                  <LinkIcon className="h-6 w-6" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-slate-900 dark:text-white text-base">NPCI Mapping Section</h3>
                    {targetSection === "npci" && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    Add customer to NPCI Aadhaar seeding, DBT benefit transfer, and APB mapper.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* CARD 3: Specific Fields based on chosen Section */}
        {targetSection === "kyc" ? (
          /* KYC Fields */
          <div className="bg-white dark:bg-slate-800 rounded-2xl border-2 border-indigo-500/30 dark:border-indigo-500/20 shadow-lg p-6 md:p-8 space-y-6 animate-fade-in">
            <div className="border-b border-slate-100 dark:border-slate-700 pb-3 flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400">
                <Fingerprint className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  KYC Verification Details
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Identity proof and verification status for KYC record
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Aadhaar Number */}
              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-350">
                  Aadhaar Number (12 Digits)
                </label>
                <input
                  type="text"
                  {...register("aadhaarNumber")}
                  maxLength={12}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl font-mono text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-slate-100 placeholder-slate-400 transition-all"
                  placeholder="12-digit Aadhaar UID"
                />
              </div>

              {/* PAN Number */}
              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-350">
                  PAN Card Number
                </label>
                <input
                  type="text"
                  {...register("panNumber")}
                  maxLength={10}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl font-mono text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-slate-100 placeholder-slate-400 transition-all uppercase"
                  placeholder="E.g. ABCDE1234F"
                />
              </div>

              {/* Identity Document Type */}
              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-350">
                  KYC Proof Document Type
                </label>
                <select
                  {...register("kycIdType")}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-slate-100 transition-all"
                >
                  <option value="Aadhaar">Aadhaar Card</option>
                  <option value="PAN">PAN Card</option>
                  <option value="Passport">Passport</option>
                  <option value="Voter ID">Voter ID Card</option>
                </select>
              </div>

              {/* Document Number */}
              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-350">
                  Document ID Number
                </label>
                <input
                  type="text"
                  {...register("kycDocNumber")}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-slate-100 placeholder-slate-400 transition-all"
                  placeholder="Identity document number"
                />
              </div>

              {/* KYC Status */}
              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-350">
                  KYC Verification Status
                </label>
                <select
                  {...register("kycStatus")}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl text-sm font-bold focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-slate-100 transition-all"
                >
                  <option value="Completed">Completed (Verified)</option>
                  <option value="Pending">Pending Verification</option>
                </select>
              </div>

              {/* Verification Officer */}
              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-350">
                  Verified By Officer
                </label>
                <input
                  type="text"
                  {...register("kycVerifiedBy")}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-slate-100 transition-all"
                />
              </div>
            </div>
          </div>
        ) : (
          /* NPCI Fields */
          <div className="bg-white dark:bg-slate-800 rounded-2xl border-2 border-emerald-500/30 dark:border-emerald-500/20 shadow-lg p-6 md:p-8 space-y-6 animate-fade-in">
            <div className="border-b border-slate-100 dark:border-slate-700 pb-3 flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400">
                <LinkIcon className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  NPCI Aadhaar Mapping Details
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Seeding parameters for central mapper & payment bridge
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Aadhaar Number */}
              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-350">
                  Aadhaar Number (12 Digits)
                </label>
                <input
                  type="text"
                  {...register("aadhaarNumber")}
                  maxLength={12}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl font-mono text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-slate-100 placeholder-slate-400 transition-all"
                  placeholder="12-digit Aadhaar UID"
                />
              </div>

              {/* NPCI Status */}
              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-350">
                  NPCI Mapping Status
                </label>
                <select
                  {...register("npciStatus")}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl text-sm font-bold focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-slate-100 transition-all"
                >
                  <option value="Linked">Linked (Seeded Active)</option>
                  <option value="Pending">Pending Mapper Confirmation</option>
                </select>
              </div>

              {/* Consent Signed */}
              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-350">
                  NPCI Consent Form Signed
                </label>
                <select
                  {...register("npciConsentSigned")}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-slate-100 transition-all"
                >
                  <option value="Yes">Yes (Signed)</option>
                  <option value="No">No</option>
                </select>
              </div>

              {/* Mapper Status */}
              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-350">
                  Central Mapper Status
                </label>
                <select
                  {...register("npciMapperStatus")}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-slate-100 transition-all"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              {/* APB Status */}
              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-350">
                  APB Payment Bridge
                </label>
                <select
                  {...register("npciApbStatus")}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-slate-100 transition-all"
                >
                  <option value="Enabled">Enabled</option>
                  <option value="Disabled">Disabled</option>
                </select>
              </div>

              {/* DBT Status */}
              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-350">
                  DBT Direct Benefit Transfer
                </label>
                <select
                  {...register("npciDbtStatus")}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-slate-100 transition-all"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Submit Actions Footer */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700/50 shadow-md p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <Link
            to={backLink}
            className="px-5 py-2.5 text-sm font-semibold rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 transition-all"
          >
            Cancel
          </Link>

          {showSectionChooser ? (
            /* Dashboard mode: show both target choice buttons */
            <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
              <button
                type="submit"
                onClick={() => setTargetSection("npci")}
                disabled={isSubmitting}
                className={`w-full sm:w-auto px-6 py-3 inline-flex items-center justify-center gap-2 text-sm font-black rounded-xl text-white transition-all shadow-md cursor-pointer ${
                  targetSection === "npci"
                    ? "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/30 scale-[1.02]"
                    : "bg-emerald-800/80 hover:bg-emerald-700 opacity-80"
                }`}
              >
                <LinkIcon className="h-4.5 w-4.5" />
                Add to NPCI Section
              </button>

              <button
                type="submit"
                onClick={() => setTargetSection("kyc")}
                disabled={isSubmitting}
                className={`w-full sm:w-auto px-6 py-3 inline-flex items-center justify-center gap-2 text-sm font-black rounded-xl text-white transition-all shadow-md cursor-pointer ${
                  targetSection === "kyc"
                    ? "bg-indigo-600 hover:bg-indigo-700 shadow-indigo-600/30 scale-[1.02]"
                    : "bg-indigo-800/80 hover:bg-indigo-700 opacity-80"
                }`}
              >
                <Fingerprint className="h-4.5 w-4.5" />
                Add to KYC Section
              </button>
            </div>
          ) : targetSection === "npci" ? (
            /* Direct NPCI mode: single NPCI submit button */
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-auto px-8 py-3.5 inline-flex items-center justify-center gap-2 text-sm font-black rounded-xl text-white bg-emerald-600 hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-600/25 cursor-pointer"
            >
              <LinkIcon className="h-5 w-5" />
              Save to NPCI Section
            </button>
          ) : (
            /* Direct KYC mode: single KYC submit button */
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-auto px-8 py-3.5 inline-flex items-center justify-center gap-2 text-sm font-black rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/25 cursor-pointer"
            >
              <Fingerprint className="h-5 w-5" />
              Save to KYC Section
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
