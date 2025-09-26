import { Request, Response } from "express";
import bcryptjs from "bcryptjs";
import jwt from "jsonwebtoken";
import { loginSchema, registerSchema } from "../utils/auth";
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const register = async (req: Request, res: Response) => {
  try {
    const parsed = registerSchema.parse(req.body);
    const hashedPassword = await bcryptjs.hash(parsed.password, 10);

    const user = await prisma.user.create({
      data: {
        name: parsed.name,
        email: parsed.email,
        password: hashedPassword,
        role: parsed.role,
        verified: true,
      },
    });

    res.status(201).json({ message: "User created successfully", user: { id: user.id, email: user.email, role: user.role } });
  } catch (error: any) {
    console.error(error);
    res.status(400).json({ error: error.errors ?? "Invalid input" });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const parsed = loginSchema.parse(req.body);

    const user = await prisma.user.findUnique({
      where: { email: parsed.email },
    });

    if (!user) return res.status(400).json({ error: "Invalid email or password" });

    const validPassword = await bcryptjs.compare(parsed.password, user.password);
    if (!validPassword) return res.status(400).json({ error: "Invalid email or password" });

    if (!user.verified) {
      return res.status(401).json({ error: "User not verified. Please verify your account." });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET as string,
      { expiresIn: "1d" }
    );

    res.json({ token });
  } catch (error: any) {
    res.status(400).json({ error: error.message ?? error});
  }
};
