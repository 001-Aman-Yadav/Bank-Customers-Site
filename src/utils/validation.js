import { z } from "zod";

export const customerSchema = z.object({
  // Strictly Compulsory Fields
  fullName: z
    .string()
    .min(2, "Full name must be at least 2 characters")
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
    .min(1, "Account number is required"),

  // Optional Personal Details
  balance: z
    .preprocess(
      (val) => {
        if (val === "" || val === undefined || val === null) return 0;
        const num = Number(val);
        return isNaN(num) ? 0 : num;
      },
      z.number().default(0)
    ),
  status: z.enum(["Active", "Blocked"]).default("Active"),
  dob: z.string().optional().or(z.literal("")),
  gender: z.string().default("Male"),
  fatherSpouseName: z.string().optional().or(z.literal("")),
  motherName: z.string().optional().or(z.literal("")),

  // Optional Identification & KYC Documents
  panNumber: z
    .string()
    .optional()
    .or(z.literal(""))
    .transform((val) => (val ? val.toUpperCase() : "")),
  aadhaarNumber: z
    .string()
    .optional()
    .or(z.literal("")),
  kycStatus: z.string().default("Pending"),
  npciStatus: z.string().default("Pending"),
  kycIdType: z.string().default("Aadhaar"),
  kycDocNumber: z.string().optional().or(z.literal("")),
  kycVerifiedBy: z.string().default("Admin"),
  kycVerifyDate: z.string().optional().or(z.literal("")),
  kycRemarks: z.string().optional().or(z.literal("")),

  // Optional NPCI Fields
  npciConsentSigned: z.string().default("Yes"),
  npciMapperStatus: z.string().default("Active"),
  npciApbStatus: z.string().default("Enabled"),
  npciDbtStatus: z.string().default("Active"),
  npciSeedingDate: z.string().optional().or(z.literal("")),

  // Optional Address & Bank Info
  address: z.string().optional().or(z.literal("")),
  city: z.string().optional().or(z.literal("")),
  state: z.string().optional().or(z.literal("")),
  pinCode: z.string().optional().or(z.literal("")),
  accountType: z.string().default("Savings"),
  branchName: z.string().default("Apex Main Branch"),
  ifscCode: z.string().default("APEX0123456"),
  nomineeName: z.string().optional().or(z.literal("")),
  nomineeRelation: z.string().optional().or(z.literal("")),
});
