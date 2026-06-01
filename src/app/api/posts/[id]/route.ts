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

async function getPost(id: string) {
  return prisma.blogPost.findUnique({
    where: { id: Number(id) },
  });
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const post = await getPost(id);

    if (!post) {
      return NextResponse.json({ mensaje: "Dato no encontrado" }, { status: 404 });
    }

    return NextResponse.json(post, { status: 200 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { mensaje: "Ocurrió un error al obtener el dato" },
      { status: 500 },
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const authorized = await isAuthorizedAdmin(request);

    if (!authorized) {
      return NextResponse.json(
        { mensaje: "Correo no autorizado para editar posts" },
        { status: 403 },
      );
    }

    const { id } = await params;
    const post = await getPost(id);

    if (!post) {
      return NextResponse.json({ mensaje: "Dato no encontrado" }, { status: 404 });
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

    const updatedPost = await prisma.blogPost.update({
      where: { id: Number(id) },
      data: result.data,
    });

    return NextResponse.json(updatedPost, { status: 200 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { mensaje: "Ocurrió un error al actualizar el dato" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const authorized = await isAuthorizedAdmin(request);

    if (!authorized) {
      return NextResponse.json(
        { mensaje: "Correo no autorizado para eliminar posts" },
        { status: 403 },
      );
    }

    const { id } = await params;
    const post = await getPost(id);

    if (!post) {
      return NextResponse.json({ mensaje: "Dato no encontrado" }, { status: 404 });
    }

    await prisma.blogPost.delete({
      where: { id: Number(id) },
    });

    return NextResponse.json({ mensaje: "Dato eliminado correctamente" }, { status: 200 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { mensaje: "Ocurrió un error al eliminar el dato" },
      { status: 500 },
    );
  }
}
