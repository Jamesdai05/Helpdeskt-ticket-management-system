import z from "zod";

export const userSchema = z.object({
  name: z.string().trim().min(3, "name must be at least 3 characters.").max(20, "name cannot exceed 20 characters."),
  email: z.email().trim().toLowerCase(),
  password: z.string().min(8, "Password must be at least 8 characters.").regex(/[A-Z]/, "Password must contain an uppercase letter.").regex(/[a-z]/, "Password must contain a lowercase letter.").regex(/[0-9]/, "Password must contain a number."),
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
  newpassword: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .regex(/[A-Z]/, "Password must contain an uppercase letter.")
    .regex(/[a-z]/, "Password must contain a lowercase letter.")
    .regex(/[0-9]/, "Password must contain a number."),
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