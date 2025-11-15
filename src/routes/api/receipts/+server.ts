import { PrismaClient } from "$lib/index";
import type { Receipt } from "../../../types/receipt";
import { json, type RequestHandler } from "@sveltejs/kit";
import { mkdir, writeFile } from "fs/promises";
import path from "path";

const prisma = new PrismaClient();
const allowedTypes = [
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
  "application/pdf",
];

export const GET: RequestHandler = async ({ url }) => {
  try {
    const categoryId = url.searchParams.get("categoryId");
    const receipts: Receipt[] = await prisma.receipt.findMany({
      where: categoryId ? { categoryId: Number(categoryId) } : {},
      include: { category: true },
    });
    return json(receipts);
  } catch (error) {
    return json({ error: "Failed to fetch receipts" }, { status: 500 });
  }
};

export const POST: RequestHandler = async ({ request }) => {
  try {
    const formData = await request.formData();
    const merchant = formData.get("merchant") as string;
    const amount = Number(formData.get("amount"));
    const date = new Date(formData.get("date") as string);
    const categoryId = Number(formData.get("categoryId"));
    const file = formData.get("file") as File;
    const filePath = `/uploads/${file.name}`;
    const uploadsDir = path.join(process.cwd(), "static/uploads");

    if (!merchant || !amount || !date || !categoryId || !file) {
      return new Response(
        JSON.stringify({ error: "All fields are required" }),
        {
          status: 400,
        }
      );
    }

    if (!allowedTypes.includes(file.type)) {
      return json({ error: "Unsupported file type" }, { status: 400 });
    }

    const fullPath = path.join(uploadsDir, file.name);
    const buffer = Buffer.from(await file.arrayBuffer());
    const receipt: Receipt = await prisma.receipt.create({
      data: {
        merchant,
        amount,
        date: new Date(date),
        filePath,
        category: { connect: { id: categoryId } },
      },
      include: { category: true },
    });

    await mkdir(uploadsDir, { recursive: true });
    await writeFile(fullPath, buffer);

    return json({ data: receipt, status: 201 }, { status: 201 });
  } catch (error) {
    return json(
      { error: "Failed to create receipt", status: 500 },
      { status: 500 }
    );
  }
};
