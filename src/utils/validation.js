import { z } from "zod";

export const customerSchema = z.object({
  fullName: z
    .string()
    .min(3, "Full name must be at least 3 characters")
    .max(50, "Full name must be less than 50 characters")
    .trim(),
  email: z
    .string()
    .min(1, "Email is required")
    .email("Invalid email address")
    .trim(),
  phone: z
    .string()
    .min(1, "Phone number is required")
    .regex(/^\d{10}$/, "Phone number must be exactly 10 digits"),
  accountNumber: z
    .string()
    .min(1, "Account number is required")
    .regex(/^\d{10}$/, "Account number must be exactly 10 digits"),
  balance: z
    .preprocess(
      (val) => {
        if (val === "" || val === undefined || val === null) return undefined;
        const num = Number(val);
        return isNaN(num) ? val : num;
      },
      z.number({ invalid_type_error: "Balance must be a number" })
        .min(0, "Balance cannot be negative")
    ),
  status: z.enum(["Active", "Blocked"], {
    errorMap: () => ({ message: "Status must be either Active or Blocked" }),
  }),
  // New Personal Details
  dob: z
    .string()
    .min(1, "Date of birth is required"),
  gender: z.enum(["Male", "Female", "Other"], {
    errorMap: () => ({ message: "Please select gender" }),
  }),
  fatherSpouseName: z
    .string()
    .min(3, "Father/Spouse name must be at least 3 characters")
    .max(50, "Father/Spouse name must be less than 50 characters")
    .trim(),
  motherName: z
    .string()
    .min(3, "Mother's name must be at least 3 characters")
    .max(50, "Mother's name must be less than 50 characters")
    .trim(),
  // Identification Documents (KYC)
  panNumber: z
    .string()
    .min(1, "PAN card number is required")
    .regex(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/i, "Invalid PAN Card format (e.g. ABCDE1234F)")
    .transform((val) => val.toUpperCase()),
  aadhaarNumber: z
    .string()
    .min(1, "Aadhaar number is required")
    .regex(/^\d{12}$/, "Aadhaar must be exactly 12 digits"),
  kycStatus: z.enum(["Completed", "Pending", "Failed"], {
    errorMap: () => ({ message: "Please select a valid KYC status" }),
  }),
  npciStatus: z.enum(["Linked", "Not Linked", "Pending"], {
    errorMap: () => ({ message: "Please select a valid NPCI status" }),
  }),
  // Detailed KYC sub-fields
  kycIdType: z.enum(["Aadhaar", "PAN", "Passport", "Voter ID"], {
    errorMap: () => ({ message: "Please select a valid Document Type" }),
  }),
  kycDocNumber: z.string().min(1, "Document number is required"),
  kycVerifiedBy: z.string().min(1, "Verification officer name is required"),
  kycVerifyDate: z.string().min(1, "Verification date is required"),
  kycRemarks: z.string().optional().or(z.literal("")),

  // Detailed NPCI sub-fields
  npciConsentSigned: z.enum(["Yes", "No"], {
    errorMap: () => ({ message: "Please select Consent Signed status" }),
  }),
  npciMapperStatus: z.enum(["Active", "Inactive"], {
    errorMap: () => ({ message: "Please select Mapper Status" }),
  }),
  npciApbStatus: z.enum(["Enabled", "Disabled"], {
    errorMap: () => ({ message: "Please select APB status" }),
  }),
  npciDbtStatus: z.enum(["Active", "Inactive"], {
    errorMap: () => ({ message: "Please select DBT status" }),
  }),
  npciSeedingDate: z.string().min(1, "Seeding date is required"),

  // Address Details
  address: z
    .string()
    .min(5, "Address must be at least 5 characters")
    .trim(),
  city: z
    .string()
    .min(2, "City must be at least 2 characters")
    .trim(),
  state: z
    .string()
    .min(2, "State must be at least 2 characters")
    .trim(),
  pinCode: z
    .string()
    .min(1, "Pin code is required")
    .regex(/^\d{6}$/, "Pin code must be exactly 6 digits"),
  // Bank Account & Nominee Details
  accountType: z.enum(["Savings", "Current", "Fixed Deposit", "Recurring Deposit"], {
    errorMap: () => ({ message: "Please select account type" }),
  }),
  branchName: z
    .string()
    .min(2, "Branch name must be at least 2 characters")
    .trim(),
  ifscCode: z
    .string()
    .min(1, "IFSC Code is required")
    .regex(/^[A-Z]{4}0[A-Z0-9]{6}$/i, "Invalid IFSC format (e.g. APEX0123456)")
    .transform((val) => val.toUpperCase()),
  nomineeName: z
    .string()
    .optional()
    .or(z.literal("")),
  nomineeRelation: z
    .string()
    .optional()
    .or(z.literal("")),
});

