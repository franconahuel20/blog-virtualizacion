import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";
import z from "zod";

const profileSchema = z.object({
  nombreCompleto: z.string().trim().min(3, "El nombre completo es obligatorio"),
  carrera: z.string().trim().min(3, "La carrera es obligatoria"),
  institucion: z.string().trim().min(3, "La institución es obligatoria"),
  email: z.email("Debe ingresar un email válido"),
  telefono: z.string().trim().optional(),
  descripcion: z.string().trim().min(10, "La descripción debe tener al menos 10 caracteres"),
  imagenUrl: z.string().trim().min(1, "La imagen es obligatoria").default("/profile.svg"),
});

const defaultProfile = {
  nombreCompleto: "Franco Herrera",
  carrera: "Ingeniería en Sistemas de Información",
  institucion: "Universidad Tecnológica Nacional - Facultad Regional Tucumán",
  email: "franco.herrera.1729@gmail.com",
  telefono: "",
  descripcion:
    "Soy estudiante avanzado y desarrollador orientado a ingeniería de datos, aplicaciones web y soluciones cloud. Este blog personal reúne datos, experiencias y avances académicos.",
  imagenUrl: "/profile.svg",
};

async function getOrCreateProfile() {
  const profile = await (prisma as any).personalProfile.findFirst({
    orderBy: { id: "asc" },
  });

  if (profile) return profile;

  return (prisma as any).personalProfile.create({
    data: defaultProfile,
  });
}

export async function GET() {
  try {
    const profile = await getOrCreateProfile();
    return NextResponse.json(profile, { status: 200 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { mensaje: "Ocurrió un error al obtener los datos personales" },
      { status: 500 },
    );
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const result = profileSchema.safeParse(body);

    if (!result.success) {
      const errors: Record<string, string> = {};
      result.error.issues.forEach((issue) => {
        const field = issue.path[0] as string;
        errors[field] = issue.message;
      });
      return NextResponse.json(errors, { status: 400 });
    }

    const currentProfile = await getOrCreateProfile();
    const updatedProfile = await (prisma as any).personalProfile.update({
      where: { id: currentProfile.id },
      data: result.data,
    });

    return NextResponse.json(updatedProfile, { status: 200 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { mensaje: "Ocurrió un error al actualizar los datos personales" },
      { status: 500 },
    );
  }
}
