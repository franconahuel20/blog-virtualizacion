import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import z from "zod";

const ADMIN_EMAIL = "franconahuel20@gmail.com";

const postSchema = z.object({
  titulo: z.string().trim().min(3, "El título es obligatorio"),
  contenido: z.string().trim().min(5, "El contenido es obligatorio"),
  categoria: z.string().trim().min(3).default("Dato personal"),
});

async function isAuthorizedAdmin(request: Request) {
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  return session?.user?.email === ADMIN_EMAIL;
}

export async function GET() {
  try {
    const posts = await prisma.blogPost.findMany({
      orderBy: { fechaCreacion: "desc" },
    });

    return NextResponse.json(posts, { status: 200 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { mensaje: "Ocurrió un error al listar los datos del blog" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const authorized = await isAuthorizedAdmin(request);

    if (!authorized) {
      return NextResponse.json(
        { mensaje: "Correo no autorizado para crear posts" },
        { status: 403 },
      );
    }

    const body = await request.json();
    const result = postSchema.safeParse(body);

    if (!result.success) {
      const errors: Record<string, string> = {};
      result.error.issues.forEach((issue) => {
        const field = issue.path[0] as string;
        errors[field] = issue.message;
      });
      return NextResponse.json(errors, { status: 400 });
    }

    const post = await prisma.blogPost.create({
      data: result.data,
    });

    return NextResponse.json(post, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { mensaje: "Ocurrió un error al agregar un nuevo dato al blog" },
      { status: 500 },
    );
  }
}
