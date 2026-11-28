import z from "zod";

export const userSchema = z.object({
  name: z.string().trim().min(3, "name must be at least 3 characters.").max(20, "name cannot exceed 20 characters.0"),
  email: z.email().trim().toLowerCase(),
  password: z.string().trim().min(8, "Password must be at least 8 characters.").regex(/[A-Z]/, "Password must contain a uppercase letter.").regex(/[a-z]/, "Password must contain a lower letter.").regex(/[0-9]/, "Password must contain a number."),
  role: z.enum(["ADMIN", "USER"]),
});

export const registrationSchema = userSchema.
  omit({
  role:true,
})
  .extend({
    confirmpassword: z.string().min(2, "Password must be 2 characters long"),
  })
  .refine((data) => data.password === data.confirmpassword, { message: "Password must be matched", path: ["confirmpassword"] });


export const loginSchema = userSchema.pick({
  email: true,
  password:true,
})
  .extend({ password:z.string().min(1,"Password is required.")})

export type RegisterFormData = z.infer<typeof registrationSchema>;
export type UserType = z.infer<typeof userSchema>;

export type LoginFormData = z.infer<typeof loginSchema>;