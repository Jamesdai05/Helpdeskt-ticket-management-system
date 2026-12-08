"use server";

import { prisma } from "@/db/prisma"; //use to the model to manipulate the data
import { signAuthToken, setAuthCookie, removeAuthCookie, requireAuth } from "@/lib/auth";
import { logEvent } from "@/utils/sentry";
import bcrypt from "bcryptjs";
import { Prisma } from "@/generated/prisma/client";
import { redirect } from "next/navigation";
import { getRetryAfter, recordFailure, releaseAttempt, resetFailures } from "@/lib/rateLimit";
import { getClientIp } from "@/lib/clientIp";
import { changePasswordSchema, loginSchema, RegisterFormData, changePasswordData,registrationSchema,LoginFormData } from "@/lib/data/user.schema";
import z from "zod";


type Response<T = object> = {
  success: boolean;
  message:string;
  errors?: Partial<Record<keyof T, string[]>>;
}

const userRegistration = async (prevstate: Response<RegisterFormData>, formData: FormData): Promise<Response<RegisterFormData>> => {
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

// Failed-login limits: per account (stops guessing one user's password)
// and per IP (stops one client spraying many accounts).
const LOGIN_EMAIL_LIMIT = { max: 5, windowMs: 15 * 60 * 1000 };
const LOGIN_IP_LIMIT = { max: 20, windowMs: 15 * 60 * 1000 };

// Compared against when the email doesn't exist, so an unknown email takes as long as a
// wrong password (no timing leak) and costs the same bcrypt work. A cost-10 hash of random
// bytes nobody knows; keep its cost equal to the bcrypt.hash(..., 10) calls in this file.
const DUMMY_PASSWORD_HASH = "$2b$10$aj0Q9m3nsM3qDnDld9qAoOyuFQVM1vxu3ahXKabBT6OQ0UOSi76C2";

const userLogIn = async (prevState: Response<LoginFormData>, formData: FormData): Promise<Response<LoginFormData>> => {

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

  const emailKey = `login:email:${email}`;
  // null when no trusted IP is available: skip the per-IP limit rather than lumping
  // every such client into one shared bucket (the per-email limit still applies).
  const clientIp = await getClientIp();
  const ipKey = clientIp ? `login:ip:${clientIp}` : null;

  const retryAfter = Math.max(
    getRetryAfter(emailKey, LOGIN_EMAIL_LIMIT),
    ipKey ? getRetryAfter(ipKey, LOGIN_IP_LIMIT) : 0,
  );
  if (retryAfter > 0) {
    logEvent("Login rate limited", "auth", {}, "warning");
    const minutes = Math.ceil(retryAfter / 60);
    return {
      success: false,
      message: `Too many failed login attempts. Please try again in ${minutes} minute${minutes === 1 ? "" : "s"}.`,
    };
  }

  // Reserve the attempt BEFORE any await. The check above and these records run
  // synchronously together, so concurrent requests can't all slip past the limit
  // while bcrypt is still running. Released again below if it wasn't a failed guess.
  recordFailure(emailKey, LOGIN_EMAIL_LIMIT);
  if (ipKey) recordFailure(ipKey, LOGIN_IP_LIMIT);
  let attemptReleased = false;

  try {
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        password:true,
      }
    });

    // always run bcrypt, even when the user doesn't exist
    const passwordMatches = await bcrypt.compare(password, user?.password ?? DUMMY_PASSWORD_HASH);

    if (!user || !passwordMatches) {
      // the reserved attempt stays counted as a failure
      logEvent("Login failed: invalid credentials", "auth", {}, "warning");
      return { success: false, message: "Invalid email or password" };
    }

    // correct password: clear this account's failures and give back the IP slot
    // (earlier IP failures are left to expire)
    resetFailures(emailKey);
    if (ipKey) releaseAttempt(ipKey);
    attemptReleased = true;

    const token = await signAuthToken({ payload: { userId: user.id } });

    if (!token) {
      throw new Error("No authentication token");
    }
    await setAuthCookie(token);
    logEvent("Log In successfully", "auth", { userId: user.id }, "info");
    return { success: true, message: "Log in successfully!" };
  } catch (error) {
    // A server error isn't a wrong guess, so don't count it against the user.
    if (!attemptReleased) {
      releaseAttempt(emailKey);
      if (ipKey) releaseAttempt(ipKey);
    }
    logEvent("Login error occurred", "auth", {}, "error", error);
    return { success: false, message: "Error during log in!" };
  }
};

const changePassword = async (prevState: Response<changePasswordData>, formData: FormData): Promise<Response<changePasswordData>> => {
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
