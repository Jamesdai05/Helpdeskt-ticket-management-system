import "dotenv/config"
import { Roles } from "@/generated/prisma/enums";

const password = process.env.SEED_USER_PASSWORD;
const password2 = process.env.SEED_USER_PASSWORD2;

if (!password || !password2) throw new Error("Password is not set in .env!");


export const users = [
  {
    name: "admin",
    email: "admin@gmail.com",
    password: password,
    role:Roles.ADMIN
  },
  {
    name: "John Doe",
    email: "johndoe@gmail.com",
    password: password2,
    role:Roles.USER,
  },
];
