import z from "zod";

// bcrypt only uses the first 72 BYTES of a password and silently ignores the rest,
// so longer passwords would match anything sharing those 72 bytes. Measured in UTF-8
// bytes, not characters: "é" is 2 bytes, most emoji are 4.
const BCRYPT_MAX_BYTES = 72;

const passwordRule = z
  .string()
  .min(8, "Password must be at least 8 characters.")
  .refine((pw) => new TextEncoder().encode(pw).length <= BCRYPT_MAX_BYTES, "Password is too long (max 72 characters).")
  .regex(/[A-Z]/, "Password must contain an uppercase letter.")
  .regex(/[a-z]/, "Password must contain a lowercase letter.")
  .regex(/[0-9]/, "Password must contain a number.");

export const userSchema = z.object({
  name: z.string().trim().min(3, "name must be at least 3 characters.").max(20, "name cannot exceed 20 characters."),
  // trim/lowercase must run BEFORE the email format check, otherwise " a@b.com " is rejected
  email: z.string().trim().toLowerCase().pipe(z.email("Invalid email address.")),
  password: passwordRule,
  role: z.enum(["ADMIN", "USER"]),
});

export const registrationSchema = userSchema.
  omit({
  role:true,
})
  .extend({
    confirmpassword: z.string().min(1, "Password is required."),
  })
  .refine((data) => data.password === data.confirmpassword, { message: "Passwords must be matched.", path: ["confirmpassword"] });


export const loginSchema = userSchema.pick({
  email: true,
  password:true,
})
  .extend({ password: z.string().min(1, "Password is required.") })


export const changePasswordSchema = z.object({
  currentpassword: z.string().min(1, "require current password"),
  newpassword: passwordRule,
  confirmpassword: z.string().min(1, "Password is required."),
})
  .refine(
  (data) => data.newpassword === data.confirmpassword, { message: "Passwords must be matched.", path: ["confirmpassword"] }
)
  .refine(
    (data) => data.currentpassword !== data.newpassword, { message: "New passwords must be different from the current password.", path: ["newpassword"] }
  );

export type RegisterFormData = z.infer<typeof registrationSchema>;
export type changePasswordData=z.infer<typeof changePasswordSchema>
export type UserType = z.infer<typeof userSchema>;

export type LoginFormData = z.infer<typeof loginSchema>;