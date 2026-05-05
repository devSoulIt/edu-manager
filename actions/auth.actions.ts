"use server";

import { hash } from "bcryptjs";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/types";

interface RegisterData {
  name: string;
  email: string;
  password: string;
}

export async function registerUser(data: RegisterData): Promise<ActionResponse> {
  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) return { success: false, error: "El email ya está registrado" };

  const hashedPassword = await hash(data.password, 12);
  await prisma.user.create({
    data: {
      name: data.name,
      email: data.email,
      password: hashedPassword,
    },
  });

  return { success: true, data: undefined };
}
