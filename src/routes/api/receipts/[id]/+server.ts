import { PrismaClient } from "$lib/index";
import { type RequestHandler } from "@sveltejs/kit";
import { unlink } from "fs/promises";
import path from "path";

const prisma = new PrismaClient();

export const DELETE: RequestHandler = async ({ params }) => {
  try {
    const { id } = params;
    const receipt = await prisma.receipt.findUnique({
      where: { id: Number(id) },
    });

    if (!receipt) {
      return new Response(JSON.stringify({ error: "Receipt not found" }), {
        status: 404,
      });
    }

    if (receipt.filePath) {
      const fileFullPath = path.join(process.cwd(), "static", receipt.filePath);
      try {
        await unlink(fileFullPath);
      } catch (err) {
        console.warn("File could not be deleted:", err);
      }
    }

    await prisma.receipt.delete({ where: { id: Number(id) } });
    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (error) {
    console.error(error);
    return new Response(JSON.stringify({ error: "Failed to delete receipt" }), {
      status: 500,
    });
  }
};
