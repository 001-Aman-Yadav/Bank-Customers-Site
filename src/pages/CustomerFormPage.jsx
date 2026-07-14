import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { customerSchema } from "../utils/validation";
import { useCustomers } from "../hooks/useCustomers";
import { 
  ArrowLeft, 
  Save, 
  User, 
  Fingerprint, 
  MapPin, 
  CreditCard, 
  Heart,
  AlertCircle,
  ShieldAlert,
  Link as LinkIcon
} from "lucide-react";
import toast from "react-hot-toast";

export default function CustomerFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addCustomer, updateCustomer, getCustomerById } = useCustomers();
  const [activeSection, setActiveSection] = useState("personal");

  const isEditMode = !!id;

  const generateRandomAccount = () => {
    return Math.floor(1000000000 + Math.random() * 9000000000).toString();
  };

  const {
    register,
    handleSubmit,
    setValue,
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
      kycStatus: "Pending",
      npciStatus: "Pending",
      // KYC subfields
      kycIdType: "Aadhaar",
      kycDocNumber: "",
      kycVerifiedBy: "Admin",
      kycVerifyDate: new Date().toISOString().split("T")[0],
      kycRemarks: "",
      // NPCI subfields
      npciConsentSigned: "No",
      npciMapperStatus: "Inactive",
      npciApbStatus: "Disabled",
      npciDbtStatus: "Inactive",
      npciSeedingDate: new Date().toISOString().split("T")[0],
      address: "",
      city: "",
      state: "",
      pinCode: "",
      accountType: "Savings",
      branchName: "Apex Branch",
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
        reset({
          fullName: customer.fullName,
          email: customer.email,
          phone: customer.phone,
          accountNumber: customer.accountNumber,
          balance: customer.balance.toString(),
          status: customer.status,
          dob: customer.dob || "",
          gender: customer.gender || "Male",
          fatherSpouseName: customer.fatherSpouseName || "",
          motherName: customer.motherName || "",
          panNumber: customer.panNumber || "",
          aadhaarNumber: customer.aadhaarNumber || "",
          kycStatus: customer.kycStatus || "Pending",
          npciStatus: customer.npciStatus || "Pending",
          // KYC subfields
          kycIdType: customer.kycIdType || "Aadhaar",
          kycDocNumber: customer.kycDocNumber || "",
          kycVerifiedBy: customer.kycVerifiedBy || "Admin",
          kycVerifyDate: customer.kycVerifyDate || new Date().toISOString().split("T")[0],
          kycRemarks: customer.kycRemarks || "",
          // NPCI subfields
          npciConsentSigned: customer.npciConsentSigned || "No",
          npciMapperStatus: customer.npciMapperStatus || "Inactive",
          npciApbStatus: customer.npciApbStatus || "Disabled",
          npciDbtStatus: customer.npciDbtStatus || "Inactive",
          npciSeedingDate: customer.npciSeedingDate || new Date().toISOString().split("T")[0],
          address: customer.address || "",
          city: customer.city || "",
          state: customer.state || "",
          pinCode: customer.pinCode || "",
          accountType: customer.accountType || "Savings",
          branchName: customer.branchName || "Apex Branch",
          ifscCode: customer.ifscCode || "APEX0123456",
          nomineeName: customer.nomineeName || "",
          nomineeRelation: customer.nomineeRelation || "",
        });
      } else {
        toast.error("Customer profile not found.");
        navigate("/customers");
      }
    }
  }, [id, isEditMode, getCustomerById, reset, navigate]);

  const onSubmit = async (data) => {
    try {
      if (isEditMode) {
        updateCustomer(id, data);
        toast.success("Customer profile updated successfully!");
        navigate("/customers");
      } else {
        addCustomer(data);
        toast.success("New customer registered successfully!");
        // Reset/refresh form for new input and stay on the page
        reset({
          fullName: "",
          email: "",
          phone: "",
          accountNumber: generateRandomAccount(),
          balance: "",
          status: "Active",
          dob: "",
          gender: "Male",
          fatherSpouseName: "",
          motherName: "",
          panNumber: "",
          aadhaarNumber: "",
          kycStatus: "Pending",
          npciStatus: "Pending",
          kycIdType: "Aadhaar",
          kycDocNumber: "",
          kycVerifiedBy: "Admin",
          kycVerifyDate: new Date().toISOString().split("T")[0],
          kycRemarks: "",
          npciConsentSigned: "No",
          npciMapperStatus: "Inactive",
          npciApbStatus: "Disabled",
          npciDbtStatus: "Inactive",
          npciSeedingDate: new Date().toISOString().split("T")[0],
          address: "",
          city: "",
          state: "",
          pinCode: "",
          accountType: "Savings",
          branchName: "Apex Branch",
          ifscCode: "APEX0123456",
          nomineeName: "",
          nomineeRelation: "",
        });
        setActiveSection("personal");
      }
    } catch (error) {
      console.error(error);
      toast.error("An error occurred while saving the profile.");
    }
  };

  const sections = [
    { id: "personal", label: "Personal Details", icon: User },
    { id: "kyc", label: "KYC Details", icon: Fingerprint },
    { id: "address", label: "Address Information", icon: MapPin },
    { id: "account", label: "Account & NPCI Details", icon: CreditCard },
  ];

  // Helper to check if a section contains any validation errors
  const hasSectionErrors = (sectionId) => {
    if (sectionId === "personal") {
      return !!(errors.fullName || errors.email || errors.phone || errors.dob || errors.gender || errors.fatherSpouseName || errors.motherName);
    }
    if (sectionId === "kyc") {
      return !!(errors.aadhaarNumber || errors.panNumber || errors.kycStatus || errors.kycIdType || errors.kycDocNumber || errors.kycVerifiedBy || errors.kycVerifyDate);
    }
    if (sectionId === "address") {
      return !!(errors.address || errors.city || errors.state || errors.pinCode);
    }
    if (sectionId === "account") {
      return !!(errors.accountNumber || errors.accountType || errors.branchName || errors.ifscCode || errors.balance || errors.status || errors.npciStatus || errors.npciConsentSigned || errors.npciMapperStatus || errors.npciApbStatus || errors.npciDbtStatus || errors.npciSeedingDate);
    }
    return false;
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      {/* Back link & Title */}
      <div className="space-y-4">
        <Link
          to="/customers"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to customers
        </Link>
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {isEditMode ? "Edit Customer Profile" : "Register New Account"}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {isEditMode
              ? "Update comprehensive credentials, verification status, and account parameters."
              : "Register a fully detailed client profile with complete banking metadata."}
          </p>
        </div>
      </div>

      {/* Section Tab Switchers */}
      <div className="flex overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 gap-2 border-b border-slate-200 dark:border-slate-800">
        {sections.map((sec) => {
          const Icon = sec.icon;
          const isErroneous = hasSectionErrors(sec.id);
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => setActiveSection(sec.id)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-bold border-b-2 whitespace-nowrap transition-all duration-200 cursor-pointer
                ${
                  activeSection === sec.id
                    ? "border-indigo-600 text-indigo-650 dark:text-indigo-400 dark:border-indigo-400"
                    : "border-transparent text-slate-455 hover:text-slate-800 dark:hover:text-slate-200"
                }
              `}
            >
              <Icon className="h-4.5 w-4.5" />
              {sec.label}
              {isErroneous && (
                <span className="p-1 rounded-full bg-rose-500 text-white leading-none">
                  <ShieldAlert className="h-3 w-3" />
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Form Container */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700/50 shadow-lg overflow-hidden"
      >
        <div className="p-6 md:p-8">
          {/* SECTION 1: Personal Details */}
          <div className={activeSection === "personal" ? "space-y-6" : "hidden"}>
            <div className="border-b border-slate-100 dark:border-slate-700 pb-3 flex items-center gap-2">
              <User className="h-5 w-5 text-indigo-500" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Personal Profile</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Full Name */}
              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-350">Full Name</label>
                <input
                  type="text"
                  {...register("fullName")}
                  className={`w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-slate-100 placeholder-slate-400 transition-all ${errors.fullName ? "border-rose-500 focus:ring-rose-500/10 focus:border-rose-500" : "border-slate-200 dark:border-slate-700/80"}`}
                  placeholder="E.g. Aarav Sharma"
                />
                {errors.fullName && <p className="text-xs text-rose-500 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.fullName.message}</p>}
              </div>

              {/* DOB */}
              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-350">Date of Birth</label>
                <input
                  type="date"
                  {...register("dob")}
                  className={`w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-slate-100 transition-all ${errors.dob ? "border-rose-500 focus:ring-rose-500/10 focus:border-rose-500" : "border-slate-200 dark:border-slate-700/80"}`}
                />
                {errors.dob && <p className="text-xs text-rose-500 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.dob.message}</p>}
              </div>

              {/* Gender */}
              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-350">Gender</label>
                <select
                  {...register("gender")}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-slate-100 transition-all"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
                {errors.gender && <p className="text-xs text-rose-500 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.gender.message}</p>}
              </div>

              {/* Phone */}
              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-350">Phone Number</label>
                <input
                  type="text"
                  maxLength={10}
                  {...register("phone")}
                  className={`w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-slate-100 placeholder-slate-400 transition-all ${errors.phone ? "border-rose-500 focus:ring-rose-500/10 focus:border-rose-500" : "border-slate-200 dark:border-slate-700/80"}`}
                  placeholder="10-digit mobile number"
                />
                {errors.phone && <p className="text-xs text-rose-500 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.phone.message}</p>}
              </div>

              {/* Email */}
              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-350">Email Address</label>
                <input
                  type="email"
                  {...register("email")}
                  className={`w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-slate-100 placeholder-slate-400 transition-all ${errors.email ? "border-rose-500 focus:ring-rose-500/10 focus:border-rose-500" : "border-slate-200 dark:border-slate-700/80"}`}
                  placeholder="client@example.com"
                />
                {errors.email && <p className="text-xs text-rose-500 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.email.message}</p>}
              </div>

              {/* Father/Spouse Name */}
              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-350">Father's or Spouse's Name</label>
                <input
                  type="text"
                  {...register("fatherSpouseName")}
                  className={`w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-slate-100 placeholder-slate-400 transition-all ${errors.fatherSpouseName ? "border-rose-500 focus:ring-rose-500/10 focus:border-rose-500" : "border-slate-200 dark:border-slate-700/80"}`}
                  placeholder="Father / Spouse full name"
                />
                {errors.fatherSpouseName && <p className="text-xs text-rose-500 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.fatherSpouseName.message}</p>}
              </div>

              {/* Mother Name */}
              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-350">Mother's Name</label>
                <input
                  type="text"
                  {...register("motherName")}
                  className={`w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-slate-100 placeholder-slate-400 transition-all ${errors.motherName ? "border-rose-500 focus:ring-rose-500/10 focus:border-rose-500" : "border-slate-200 dark:border-slate-700/80"}`}
                  placeholder="Mother's full name"
                />
                {errors.motherName && <p className="text-xs text-rose-500 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.motherName.message}</p>}
              </div>
            </div>

            <div className="flex justify-end pt-4">
              <button
                type="button"
                onClick={() => setActiveSection("kyc")}
                className="px-5 py-2.5 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-755 rounded-xl transition-all shadow-md cursor-pointer"
              >
                Next Step: KYC Details
              </button>
            </div>
          </div>

          {/* SECTION 2: KYC & Verification */}
          <div className={activeSection === "kyc" ? "space-y-6" : "hidden"}>
            <div className="border-b border-slate-100 dark:border-slate-700 pb-3 flex items-center gap-2">
              <Fingerprint className="h-5 w-5 text-indigo-500" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">KYC Verification Form</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Aadhaar Number */}
              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-350">Aadhaar Number (12 Digits)</label>
                <input
                  type="text"
                  maxLength={12}
                  {...register("aadhaarNumber")}
                  className={`w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-slate-100 placeholder-slate-400 transition-all ${errors.aadhaarNumber ? "border-rose-500 focus:ring-rose-500/10 focus:border-rose-500" : "border-slate-200 dark:border-slate-700/80"}`}
                  placeholder="12-digit UID"
                />
                {errors.aadhaarNumber && <p className="text-xs text-rose-500 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.aadhaarNumber.message}</p>}
              </div>

              {/* PAN Number */}
              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-350">PAN Card Number</label>
                <input
                  type="text"
                  maxLength={10}
                  {...register("panNumber")}
                  className={`w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-slate-100 placeholder-slate-400 transition-all ${errors.panNumber ? "border-rose-500 focus:ring-rose-500/10 focus:border-rose-500" : "border-slate-200 dark:border-slate-700/80"}`}
                  placeholder="E.g. ABCDE1234F"
                />
                {errors.panNumber && <p className="text-xs text-rose-500 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.panNumber.message}</p>}
              </div>

              {/* KYC ID Proof Type */}
              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-350">KYC Proof of Identity Type</label>
                <select
                  {...register("kycIdType")}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-slate-100 transition-all"
                >
                  <option value="Aadhaar">Aadhaar Card</option>
                  <option value="PAN">PAN Card</option>
                  <option value="Passport">Passport</option>
                  <option value="Voter ID">Voter ID Card</option>
                </select>
                {errors.kycIdType && <p className="text-xs text-rose-500 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.kycIdType.message}</p>}
              </div>

              {/* KYC Proof Doc Number */}
              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-350">KYC Proof Doc/ID Number</label>
                <input
                  type="text"
                  {...register("kycDocNumber")}
                  className={`w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-slate-100 placeholder-slate-400 transition-all ${errors.kycDocNumber ? "border-rose-500 focus:ring-rose-500/10 focus:border-rose-500" : "border-slate-200 dark:border-slate-700/80"}`}
                  placeholder="Identity Document ID number"
                />
                {errors.kycDocNumber && <p className="text-xs text-rose-500 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.kycDocNumber.message}</p>}
              </div>

              {/* KYC Verified By */}
              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-350">Verified By Officer</label>
                <input
                  type="text"
                  {...register("kycVerifiedBy")}
                  className={`w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-slate-100 placeholder-slate-400 transition-all ${errors.kycVerifiedBy ? "border-rose-500 focus:ring-rose-500/10 focus:border-rose-500" : "border-slate-200 dark:border-slate-700/80"}`}
                  placeholder="Officer name / ID"
                />
                {errors.kycVerifiedBy && <p className="text-xs text-rose-500 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.kycVerifiedBy.message}</p>}
              </div>

              {/* KYC Verify Date */}
              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-350">Verification Date</label>
                <input
                  type="date"
                  {...register("kycVerifyDate")}
                  className={`w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-slate-100 transition-all ${errors.kycVerifyDate ? "border-rose-500 focus:ring-rose-500/10 focus:border-rose-500" : "border-slate-200 dark:border-slate-700/80"}`}
                />
                {errors.kycVerifyDate && <p className="text-xs text-rose-500 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.kycVerifyDate.message}</p>}
              </div>

              {/* KYC Status */}
              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-350">KYC Status</label>
                <select
                  {...register("kycStatus")}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-slate-100 transition-all"
                >
                  <option value="Pending">Pending</option>
                  <option value="Completed">Completed</option>
                  <option value="Failed">Failed</option>
                </select>
                {errors.kycStatus && <p className="text-xs text-rose-500 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.kycStatus.message}</p>}
              </div>

              {/* Remarks */}
              <div className="space-y-1.5 md:col-span-2">
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-350">KYC Verification Remarks</label>
                <textarea
                  rows={2}
                  {...register("kycRemarks")}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-slate-100 placeholder-slate-400 transition-all"
                  placeholder="Verification comments/log (e.g. signature matched, documents uploaded)"
                />
              </div>
            </div>

            <div className="flex justify-between pt-4">
              <button
                type="button"
                onClick={() => setActiveSection("personal")}
                className="px-5 py-2.5 text-sm font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 rounded-xl transition-all cursor-pointer"
              >
                Back
              </button>
              <button
                type="button"
                onClick={() => setActiveSection("address")}
                className="px-5 py-2.5 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-755 rounded-xl transition-all shadow-md cursor-pointer"
              >
                Next Step: Address Details
              </button>
            </div>
          </div>

          {/* SECTION 3: Address Information */}
          <div className={activeSection === "address" ? "space-y-6" : "hidden"}>
            <div className="border-b border-slate-100 dark:border-slate-700 pb-3 flex items-center gap-2">
              <MapPin className="h-5 w-5 text-indigo-500" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Permanent Address</h2>
            </div>

            <div className="space-y-6">
              {/* Permanent Address */}
              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-350">Full Address</label>
                <textarea
                  rows={2}
                  {...register("address")}
                  className={`w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-slate-100 placeholder-slate-400 transition-all ${errors.address ? "border-rose-500 focus:ring-rose-500/10 focus:border-rose-500" : "border-slate-200 dark:border-slate-700/80"}`}
                  placeholder="Street, apartment, village, etc."
                />
                {errors.address && <p className="text-xs text-rose-500 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.address.message}</p>}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* City */}
                <div className="space-y-1.5">
                  <label className="block text-sm font-bold text-slate-700 dark:text-slate-350">City</label>
                  <input
                    type="text"
                    {...register("city")}
                    className={`w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-slate-100 placeholder-slate-400 transition-all ${errors.city ? "border-rose-500 focus:ring-rose-500/10 focus:border-rose-500" : "border-slate-200 dark:border-slate-700/80"}`}
                    placeholder="E.g. Ahmedabad"
                  />
                  {errors.city && <p className="text-xs text-rose-500 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.city.message}</p>}
                </div>

                {/* State */}
                <div className="space-y-1.5">
                  <label className="block text-sm font-bold text-slate-700 dark:text-slate-350">State</label>
                  <input
                    type="text"
                    {...register("state")}
                    className={`w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-slate-100 placeholder-slate-400 transition-all ${errors.state ? "border-rose-500 focus:ring-rose-500/10 focus:border-rose-500" : "border-slate-200 dark:border-slate-700/80"}`}
                    placeholder="E.g. Gujarat"
                  />
                  {errors.state && <p className="text-xs text-rose-500 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.state.message}</p>}
                </div>

                {/* Pin Code */}
                <div className="space-y-1.5">
                  <label className="block text-sm font-bold text-slate-700 dark:text-slate-350">Pin Code (6 Digits)</label>
                  <input
                    type="text"
                    maxLength={6}
                    {...register("pinCode")}
                    className={`w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-slate-100 placeholder-slate-400 transition-all ${errors.pinCode ? "border-rose-500 focus:ring-rose-500/10 focus:border-rose-500" : "border-slate-200 dark:border-slate-700/80"}`}
                    placeholder="380001"
                  />
                  {errors.pinCode && <p className="text-xs text-rose-500 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.pinCode.message}</p>}
                </div>
              </div>
            </div>

            <div className="flex justify-between pt-4">
              <button
                type="button"
                onClick={() => setActiveSection("kyc")}
                className="px-5 py-2.5 text-sm font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 rounded-xl transition-all cursor-pointer"
              >
                Back
              </button>
              <button
                type="button"
                onClick={() => setActiveSection("account")}
                className="px-5 py-2.5 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-755 rounded-xl transition-all shadow-md cursor-pointer"
              >
                Next Step: Account Configuration
              </button>
            </div>
          </div>

          {/* SECTION 4: Account Configuration & NPCI Seeding */}
          <div className={activeSection === "account" ? "space-y-6" : "hidden"}>
            <div className="border-b border-slate-100 dark:border-slate-700 pb-3 flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-indigo-500" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Bank Account & NPCI Aadhaar Mapping</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Account Number */}
              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-350">Account Number</label>
                <input
                  type="text"
                  maxLength={10}
                  {...register("accountNumber")}
                  disabled={isEditMode}
                  className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 placeholder-slate-400 transition-all
                    ${isEditMode ? "bg-slate-100 text-slate-500 border-slate-200 cursor-not-allowed dark:bg-slate-900/60 dark:text-slate-500 dark:border-slate-800" : "bg-slate-50 dark:bg-slate-900 dark:text-slate-100"}
                    ${errors.accountNumber && !isEditMode ? "border-rose-500 focus:ring-rose-500/10 focus:border-rose-500" : "border-slate-200 dark:border-slate-700/80"}
                  `}
                />
                {isEditMode && <p className="text-[10px] text-slate-400 dark:text-slate-500">Account number cannot be modified.</p>}
                {errors.accountNumber && !isEditMode && <p className="text-xs text-rose-500 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.accountNumber.message}</p>}
              </div>

              {/* Account Type */}
              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-350">Account Type</label>
                <select
                  {...register("accountType")}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-slate-100 transition-all"
                >
                  <option value="Savings">Savings Account</option>
                  <option value="Current">Current Account</option>
                  <option value="Fixed Deposit">Fixed Deposit</option>
                  <option value="Recurring Deposit">Recurring Deposit</option>
                </select>
                {errors.accountType && <p className="text-xs text-rose-500 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.accountType.message}</p>}
              </div>

              {/* Branch Name */}
              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-350">Branch Name</label>
                <input
                  type="text"
                  {...register("branchName")}
                  className={`w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-slate-100 placeholder-slate-400 transition-all ${errors.branchName ? "border-rose-500 focus:ring-rose-500/10 focus:border-rose-500" : "border-slate-200 dark:border-slate-700/80"}`}
                  placeholder="Apex Branch"
                />
                {errors.branchName && <p className="text-xs text-rose-500 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.branchName.message}</p>}
              </div>

              {/* IFSC Code */}
              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-350">IFSC Code</label>
                <input
                  type="text"
                  {...register("ifscCode")}
                  className={`w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-slate-100 placeholder-slate-400 transition-all ${errors.ifscCode ? "border-rose-500 focus:ring-rose-500/10 focus:border-rose-500" : "border-slate-200 dark:border-slate-700/80"}`}
                  placeholder="APEX0123456"
                />
                {errors.ifscCode && <p className="text-xs text-rose-500 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.ifscCode.message}</p>}
              </div>

              {/* Balance */}
              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-350">{isEditMode ? "Current Balance (INR)" : "Initial Deposit (INR)"}</label>
                <input
                  type="text"
                  {...register("balance")}
                  className={`w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-slate-100 placeholder-slate-400 transition-all ${errors.balance ? "border-rose-500 focus:ring-rose-500/10 focus:border-rose-500" : "border-slate-200 dark:border-slate-700/80"}`}
                  placeholder="0.00"
                />
                {errors.balance && <p className="text-xs text-rose-500 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.balance.message}</p>}
              </div>

              {/* Account Status */}
              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-350">Account Status</label>
                <select
                  {...register("status")}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-slate-100 transition-all"
                >
                  <option value="Active">Active</option>
                  <option value="Blocked">Blocked</option>
                </select>
                {errors.status && <p className="text-xs text-rose-500 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.status.message}</p>}
              </div>

              {/* NPCI Aadhaar Mapping Header */}
              <div className="md:col-span-2 pt-4 border-t border-slate-150 dark:border-slate-700 space-y-4">
                <div className="flex items-center gap-2">
                  <LinkIcon className="h-4.5 w-4.5 text-indigo-500" />
                  <h3 className="text-md font-bold text-slate-800 dark:text-slate-200">NPCI Aadhaar Mapping Configuration</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* NPCI Consent Signed */}
                  <div className="space-y-1.5">
                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-350">Aadhaar Seeding Consent Form Signed?</label>
                    <select
                      {...register("npciConsentSigned")}
                      className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-slate-100 transition-all"
                    >
                      <option value="Yes">Yes (Consent Form Signed)</option>
                      <option value="No">No (Not Signed)</option>
                    </select>
                    {errors.npciConsentSigned && <p className="text-xs text-rose-500 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.npciConsentSigned.message}</p>}
                  </div>

                  {/* NPCI Mapper Status */}
                  <div className="space-y-1.5">
                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-350">NPCI Mapper Status</label>
                    <select
                      {...register("npciMapperStatus")}
                      className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-slate-100 transition-all"
                    >
                      <option value="Active">Active (Seeded inside Central Mapper)</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                    {errors.npciMapperStatus && <p className="text-xs text-rose-500 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.npciMapperStatus.message}</p>}
                  </div>

                  {/* APB Status */}
                  <div className="space-y-1.5">
                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-350">Aadhaar Payment Bridge (APB) Channel</label>
                    <select
                      {...register("npciApbStatus")}
                      className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-slate-100 transition-all"
                    >
                      <option value="Enabled">Enabled (Direct Transfers Allowed)</option>
                      <option value="Disabled">Disabled</option>
                    </select>
                    {errors.npciApbStatus && <p className="text-xs text-rose-500 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.npciApbStatus.message}</p>}
                  </div>

                  {/* DBT Status */}
                  <div className="space-y-1.5">
                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-350">DBT Benefit Status</label>
                    <select
                      {...register("npciDbtStatus")}
                      className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-slate-100 transition-all"
                    >
                      <option value="Active">Active (Receiving DBT payments)</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                    {errors.npciDbtStatus && <p className="text-xs text-rose-500 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.npciDbtStatus.message}</p>}
                  </div>

                  {/* Seeding Date */}
                  <div className="space-y-1.5">
                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-350">Aadhaar Seeding / NPCI Date</label>
                    <input
                      type="date"
                      {...register("npciSeedingDate")}
                      className={`w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-slate-100 transition-all ${errors.npciSeedingDate ? "border-rose-500 focus:ring-rose-500/10 focus:border-rose-500" : "border-slate-200 dark:border-slate-700/80"}`}
                    />
                    {errors.npciSeedingDate && <p className="text-xs text-rose-500 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.npciSeedingDate.message}</p>}
                  </div>

                  {/* NPCI status summary */}
                  <div className="space-y-1.5">
                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-350">Combined Seeding Status</label>
                    <select
                      {...register("npciStatus")}
                      className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-slate-100 transition-all"
                    >
                      <option value="Pending">Pending Validation</option>
                      <option value="Linked">Linked successfully</option>
                      <option value="Not Linked">Not Linked</option>
                    </select>
                    {errors.npciStatus && <p className="text-xs text-rose-500 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.npciStatus.message}</p>}
                  </div>
                </div>
              </div>

              {/* Nominee Details Section */}
              <div className="md:col-span-2 pt-4 border-t border-slate-150 dark:border-slate-700 space-y-4">
                <div className="flex items-center gap-2">
                  <Heart className="h-4.5 w-4.5 text-indigo-500" />
                  <h3 className="text-md font-bold text-slate-800 dark:text-slate-200">Nominee Information (Optional)</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Nominee Name */}
                  <div className="space-y-1.5">
                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-350">Nominee Full Name</label>
                    <input
                      type="text"
                      {...register("nomineeName")}
                      className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-slate-100 placeholder-slate-400 transition-all"
                      placeholder="Nominee full name"
                    />
                  </div>

                  {/* Nominee Relation */}
                  <div className="space-y-1.5">
                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-350">Nominee Relation</label>
                    <input
                      type="text"
                      {...register("nomineeRelation")}
                      className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-slate-100 placeholder-slate-400 transition-all"
                      placeholder="E.g. Spouse, Mother, Father"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-between pt-4">
              <button
                type="button"
                onClick={() => setActiveSection("address")}
                className="px-5 py-2.5 text-sm font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 rounded-xl transition-all cursor-pointer"
              >
                Back
              </button>
            </div>
          </div>
        </div>

        {/* Actions Footer */}
        <div className="px-6 py-4 bg-slate-50/50 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-700 flex justify-end gap-3.5">
          <Link
            to="/customers"
            className="px-5 py-2.5 text-sm font-semibold rounded-xl text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-all border border-slate-200 dark:border-slate-700"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-5 py-2.5 inline-flex items-center gap-2 text-sm font-semibold rounded-xl text-white bg-indigo-600 hover:bg-indigo-755 disabled:opacity-50 transition-all shadow-md shadow-indigo-600/20 cursor-pointer font-bold"
          >
            <Save className="h-4.5 w-4.5" />
            {isEditMode ? "Save Customer Details" : "Register Account"}
          </button>
        </div>
      </form>
    </div>
  );
}
