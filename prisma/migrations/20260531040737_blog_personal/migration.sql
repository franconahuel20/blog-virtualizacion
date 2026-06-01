/*
  Warnings:

  - You are about to drop the `Alumno` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Curso` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Profesor` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `_AlumnoToCurso` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "Curso" DROP CONSTRAINT "Curso_profesorId_fkey";

-- DropForeignKey
ALTER TABLE "_AlumnoToCurso" DROP CONSTRAINT "_AlumnoToCurso_A_fkey";

-- DropForeignKey
ALTER TABLE "_AlumnoToCurso" DROP CONSTRAINT "_AlumnoToCurso_B_fkey";

-- DropTable
DROP TABLE "Alumno";

-- DropTable
DROP TABLE "Curso";

-- DropTable
DROP TABLE "Profesor";

-- DropTable
DROP TABLE "_AlumnoToCurso";

-- CreateTable
CREATE TABLE "PersonalProfile" (
    "id" SERIAL NOT NULL,
    "nombreCompleto" TEXT NOT NULL,
    "carrera" TEXT NOT NULL,
    "institucion" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "telefono" TEXT,
    "descripcion" TEXT NOT NULL,
    "imagenUrl" TEXT NOT NULL DEFAULT '/profile.svg',
    "fechaCreacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fechaActualizacion" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PersonalProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BlogPost" (
    "id" SERIAL NOT NULL,
    "titulo" TEXT NOT NULL,
    "contenido" TEXT NOT NULL,
    "categoria" TEXT NOT NULL DEFAULT 'Dato personal',
    "fechaCreacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fechaActualizacion" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BlogPost_pkey" PRIMARY KEY ("id")
);
