"use server";

import { prisma } from "@/db/prisma"; //use to the model to manipulate the data
import { signAuthToken, setAuthCookie, removeAuthCookie, requireAuth } from "@/lib/auth";
import { logEvent } from "@/utils/sentry";
import bcrypt from "bcryptjs";
import { Prisma } from "@/generated/prisma/client";
import { redirect } from "next/navigation";
import { changePasswordSchema, loginSchema, RegisterFormData, changePasswordData,registrationSchema } from "@/lib/data/user.schema";
import z from "zod";


type ResponseRe = {
  success: boolean;
  message: string;
  errors?: Partial<Record<keyof RegisterFormData, string[]>>;
};

type Response = {
  success: boolean;
  message: string;
  errors?: Partial<Record<keyof changePasswordData, string[]>>;
};

const userRegistration = async (prevstate: ResponseRe, formData: FormData): Promise<ResponseRe> => {
  //validation
  const result = registrationSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmpassword: formData.get("confirmpassword"),
  });

  if (!result.success) {
    const { fieldErrors } = z.flattenError(result.error);

    logEvent("Registration validation failed", "auth", {}, "warning");
    return { success: false, message: "Registration validation failed!", errors: fieldErrors };
  }

  const { email, password, name } = result.data;

  try {
    // check if user exsits
    const userExisted = await prisma.user.findUnique({
      where: { email },
    });

    if (userExisted) {
      logEvent("User already Exists", "auth", {}, "warning");
      return { success: false, message: "User already exists" };
    }

    // hash password
    const hashedpassword = await bcrypt.hash(password, 10);
    // create user
    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedpassword,
      },
      select: { id: true },
    });

    const token = await signAuthToken({ payload: { userId: newUser.id } });

    if (!token) {
      throw new Error("Failed to create authentication token");
    }

    await setAuthCookie(token);

    // monitor message
    logEvent("User registered successfully", "auth", { userId: newUser.id }, "info");

    return { success: true, message: "User has been successfully registered!" };
  } catch (err) {
    // below is the error of user exists situation and other error
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      logEvent("User already exists (race on create)", "auth", {}, "warning");
      return { success: false, message: "User already exists" };
    }
    logEvent("Error occurred during registration", "auth", {}, "error", err);
    return { success: false, message: "Error occurred during registration" };
  }
};

// Log user out and remove auth cookie

const logOut = async (): Promise<never> => {
  try {
    await removeAuthCookie();
    logEvent("Logged out successfully", "auth", {}, "info");
    // return { success: true, message: "User has been logged out successfully!" };
  } catch (error) {
    logEvent("Error occurred during log out", "auth", {}, "error", error);
    // return { success: false, message: "Logout failed,please try again!" };
  }
  redirect("/login?logout=success");
};

const userLogIn = async (prevState: ResponseRe, formData: FormData): Promise<ResponseRe> => {

  // validation with zod
  const result = loginSchema.safeParse({
    email: formData.get("email"),
    password:formData.get("password"),
  })

  if (!result.success) {
    const { fieldErrors } = z.flattenError(result.error);

    logEvent(
      "login validation failed",
      "auth",
      {},
      "warning"
    );
    return {success:false,message:"Login validation failed.",errors:fieldErrors}
  }

  const { email, password } = result.data;

  try {
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        password:true,
      }
    });

    if (!user || !(await bcrypt.compare(password,user.password))) {
      logEvent("User not found", "auth", {}, "warning");
      return { success: false, message: "Invalid email or password" };
    }

    const token = await signAuthToken({ payload: { userId: user.id } });

    if (!token) {
      throw new Error("No authentication token");
    }
    await setAuthCookie(token);
    logEvent("Log In successfully", "auth", { userId: user.id }, "info");
    return { success: true, message: "Log in successfully!" };
  } catch (error) {
    logEvent("Login error occurred", "auth", {}, "error", error);
    return { success: false, message: "Error during log in!" };
  }
};

const changePassword = async (prevState: Response, formData: FormData): Promise<Response> => {
  const user=await requireAuth();
  const result = changePasswordSchema.safeParse({
    currentpassword: formData.get("currentpassword"),
    newpassword: formData.get("newpassword"),
    confirmpassword:formData.get("confirmpassword"),
  })

  if (!result.success) {
    const { fieldErrors } = z.flattenError(result.error);

    logEvent("Validation in password change failed", "auth", {}, "warning");

    return {success:false,message:"Failed to change password.",errors:fieldErrors}
  }

  const { currentpassword, newpassword } = result.data;

  try {
    const existinguser = await prisma.user.findUnique({
      where: { id: user.id },
      select: { password: true },
    });

    if (!existinguser) return { success: false, message: "User not found!" };

    //verified the current password
    const isPasswordMatch = await bcrypt.compare(currentpassword, existinguser.password);

    if (!isPasswordMatch) {
      return {
        success: false,
        message: "Current password is incorrect.",
        errors: { currentpassword: ["Current password is incorrect."] },
      };
    };

    const hashedPassword = await bcrypt.hash(newpassword, 10);

    const updated=await prisma.user.updateMany({
      where: { id: user.id, password: existinguser.password },
      data: {
        password:hashedPassword,
      }
    })


    // to check if the password has been updated.
    if (updated.count === 0) {
      return {
        success: false,
        message: "Password has changed. Please try again.",
      };
    }
  } catch (err) {
    logEvent("Password update failed.", "auth", { userId: user.id }, "warning");

    return {
      success: false,
      message: "Failed to change the password.",
    }
  }

  return {
    success:true,
    message:"Update the password successfully."
  }

}

export { userRegistration, logOut, userLogIn,changePassword };
