"use client";

import Image from "next/image";
import { FormEvent, useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";

type Profile = {
  id: number;
  nombreCompleto: string;
  carrera: string;
  institucion: string;
  email: string;
  telefono?: string | null;
  descripcion: string;
};

type BlogPost = {
  id: number;
  titulo: string;
  contenido: string;
  categoria: string;
  fechaCreacion: string;
};

const ADMIN_EMAIL = "franconahuel20@gmail.com";

const initialForm = {
  titulo: "",
  contenido: "",
  categoria: "Dato personal",
};

export default function Home() {
  const { data: session } = authClient.useSession();
  const userEmail = session?.user?.email ?? "";
  const isAdmin = userEmail === ADMIN_EMAIL;

  const [profile, setProfile] = useState<Profile | null>(null);
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [authModal, setAuthModal] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const login = async () => {
    try {
      await authClient.signIn.social({
        provider: "google",
        callbackURL: "/",
      });
    } catch {
      setMessage("Error al iniciar sesión con Google.");
    }
  };

  const logout = async () => {
    try {
      await authClient.signOut();
      window.location.reload();
    } catch {
      setMessage("Error al cerrar sesión.");
    }
  };

  const loadBlog = async () => {
    try {
      const [profileResponse, postsResponse] = await Promise.all([
        fetch("/api/profile", { cache: "no-store" }),
        fetch("/api/posts", { cache: "no-store" }),
      ]);

      const profileData = profileResponse.ok
        ? await profileResponse.json()
        : null;

      const postsData = postsResponse.ok ? await postsResponse.json() : [];

      setProfile(profileData);
      setPosts(postsData);
    } catch {
      setMessage("No se pudo cargar la información del blog.");
    }
  };

  useEffect(() => {
    loadBlog().finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!userEmail) return;

    if (isAdmin) {
      setAuthModal({
        type: "success",
        text: "Login exitoso. Bienvenido administrador.",
      });
    } else {
      setAuthModal({
        type: "error",
        text: "Correo no autorizado. Solo podés ver el blog.",
      });
    }
  }, [userEmail, isAdmin]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(initialForm);
    setMessage("");
    setIsFormOpen(true);
  };

  const openEditModal = (post: BlogPost) => {
    setEditingId(post.id);
    setForm({
      titulo: post.titulo,
      contenido: post.contenido,
      categoria: post.categoria,
    });
    setMessage("");
    setIsFormOpen(true);
  };

  const closeFormModal = () => {
    setIsFormOpen(false);
    setEditingId(null);
    setForm(initialForm);
    setMessage("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!isAdmin) {
      setMessage("No tenés permisos para modificar el blog.");
      return;
    }

    setSaving(true);
    setMessage("");

    try {
      const url = editingId ? `/api/posts/${editingId}` : "/api/posts";
      const method = editingId ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      if (!response.ok) {
        setMessage("Revisá los datos ingresados antes de guardar.");
        return;
      }

      const savedPost = await response.json();

      setPosts((currentPosts) => {
        if (editingId) {
          return currentPosts.map((post) =>
            post.id === editingId ? savedPost : post,
          );
        }

        return [savedPost, ...currentPosts];
      });

      closeFormModal();
    } catch {
      setMessage("Ocurrió un error al guardar el post.");
    } finally {
      setSaving(false);
    }
  };

  const deletePost = async (postId: number) => {
    if (!isAdmin) {
      setMessage("No tenés permisos para eliminar posts.");
      return;
    }

    const confirmed = window.confirm("¿Seguro que querés eliminar este post?");
    if (!confirmed) return;

    try {
      const response = await fetch(`/api/posts/${postId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        setMessage("No se pudo eliminar el post.");
        return;
      }

      setPosts((currentPosts) =>
        currentPosts.filter((post) => post.id !== postId),
      );
    } catch {
      setMessage("Ocurrió un error al eliminar el post.");
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <section className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-10 lg:px-8">
        <header className="flex flex-col gap-6 rounded-3xl border border-white/10 bg-white/10 p-6 shadow-2xl backdrop-blur md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-300">
              Blog Personal
            </p>

            <h1 className="mt-3 text-4xl font-bold tracking-tight md:text-5xl">
              Servicio de Blog Personal
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-7 text-slate-300">
              Página principal con datos personales, imagen del alumno y posts
              visibles para todos. El CRUD queda habilitado solo para el correo
              autorizado.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            {!isAdmin && (
              <button
                onClick={login}
                className="rounded-full border border-white/20 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Iniciar sesión con Google
              </button>
            )}

            {isAdmin && (
              <button
                onClick={logout}
                className="rounded-full border border-red-300/40 px-5 py-3 text-sm font-semibold text-red-200 transition hover:bg-red-500/20"
              >
                Salir
              </button>
            )}
          </div>
        </header>

        {authModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
            <div className="w-full max-w-md rounded-3xl border border-white/10 bg-slate-900 p-8 text-center shadow-2xl">
              <div
                className={`mx-auto flex h-20 w-20 items-center justify-center rounded-full text-5xl ${
                  authModal.type === "success"
                    ? "bg-green-500/20 text-green-300"
                    : "bg-red-500/20 text-red-300"
                }`}
              >
                {authModal.type === "success" ? "✓" : "✕"}
              </div>
              <h2 className="mt-5 text-2xl font-bold">
                {authModal.type === "success" ? "Acceso autorizado" : "Acceso denegado"}
              </h2>
              <p className="mt-3 text-slate-300">{authModal.text}</p>
              <button
                onClick={() => setAuthModal(null)}
                className="mt-6 rounded-2xl bg-slate-100 px-6 py-3 font-bold text-slate-950"
              >
                Aceptar
              </button>
            </div>
          </div>
        )}

        {loading ? (
          <div className="rounded-3xl border border-white/10 bg-white/10 p-8 text-slate-300">
            Cargando blog personal...
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
            <section className="rounded-3xl border border-white/10 bg-white/10 p-6 shadow-2xl">
              <h2 className="text-2xl font-bold">Datos personales</h2>

              <div className="mt-6 flex flex-col gap-6">
                <div className="relative h-72 overflow-hidden rounded-3xl border border-white/10 bg-slate-900">
                  <Image
                    src="/1748058287850.jpg"
                    alt="Foto personal de Franco Herrera"
                    fill
                    priority
                    className="object-cover"
                  />
                </div>

                <div>
                  <h3 className="text-3xl font-bold">
                    {profile?.nombreCompleto ?? "Franco Herrera"}
                  </h3>

                  <p className="mt-2 text-cyan-200">
                    {profile?.carrera ?? "Ingeniería en Sistemas de Información"}
                  </p>

                  <p className="mt-1 text-sm text-slate-400">
                    {profile?.institucion ??
                      "Universidad Tecnológica Nacional - FRT"}
                  </p>
                </div>

                <p className="leading-7 text-slate-300">
                  {profile?.descripcion ??
                    "Estudiante avanzado y desarrollador orientado a ingeniería de datos, aplicaciones web y cloud."}
                </p>

                <div className="rounded-2xl bg-slate-900/70 p-4 text-sm text-slate-300">
                  <p>
                    <span className="font-semibold text-white">Email:</span>{" "}
                    {profile?.email ?? "franco.herrera.1729@gmail.com"}
                  </p>

                  {profile?.telefono && (
                    <p className="mt-2">
                      <span className="font-semibold text-white">Teléfono:</span>{" "}
                      {profile.telefono}
                    </p>
                  )}
                </div>
              </div>
            </section>

            <section className="flex flex-col gap-6">
              <div className="rounded-3xl border border-white/10 bg-white/10 p-6 shadow-2xl">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div>
                    <h2 className="text-2xl font-bold">Posts del blog</h2>
                    <p className="mt-2 text-sm text-slate-300">
                      {isAdmin
                        ? "Modo administrador: podés crear, ver, editar y eliminar posts."
                        : "Modo visitante: podés ver la información personal y los posts."}
                    </p>
                  </div>

                  {isAdmin && (
                    <button
                      onClick={openCreateModal}
                      className="rounded-2xl bg-green-500 px-6 py-4 text-lg font-bold text-white shadow-lg transition hover:bg-green-400"
                    >
                      + Agregar nuevo post
                    </button>
                  )}
                </div>

                {message && <p className="mt-4 text-sm text-cyan-100">{message}</p>}

                <div className="mt-6 grid gap-4">
                  {posts.length === 0 && (
                    <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-5 text-slate-300">
                      Todavía no hay posts cargados.
                    </div>
                  )}

                  {posts.map((post) => (
                    <article
                      key={post.id}
                      className="rounded-2xl border border-white/10 bg-slate-900/70 p-5"
                    >
                      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">
                            {post.categoria}
                          </p>
                          <h3 className="mt-2 text-xl font-bold">{post.titulo}</h3>
                          <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-300">
                            {post.contenido}
                          </p>
                        </div>

                        <div className="flex gap-3">
                          <button
                            title="Ver artículo"
                            onClick={() => setSelectedPost(post)}
                            className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-500 text-xl text-white transition hover:bg-blue-400"
                          >
                            👁
                          </button>

                          {isAdmin && (
                            <>
                              <button
                                title="Editar post"
                                onClick={() => openEditModal(post)}
                                className="flex h-11 w-11 items-center justify-center rounded-full bg-violet-500 text-xl text-white transition hover:bg-violet-400"
                              >
                                ✎
                              </button>

                              <button
                                title="Eliminar post"
                                onClick={() => deletePost(post.id)}
                                className="flex h-11 w-11 items-center justify-center rounded-full bg-red-500 text-xl text-white transition hover:bg-red-400"
                              >
                                ✕
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </section>
          </div>
        )}

        {selectedPost && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
            <div className="w-full max-w-2xl rounded-3xl border border-white/10 bg-slate-900 p-8 shadow-2xl">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-cyan-300">
                {selectedPost.categoria}
              </p>
              <h2 className="mt-3 text-3xl font-bold">{selectedPost.titulo}</h2>
              <p className="mt-5 whitespace-pre-line leading-7 text-slate-300">
                {selectedPost.contenido}
              </p>
              <button
                onClick={() => setSelectedPost(null)}
                className="mt-8 rounded-2xl bg-slate-100 px-6 py-3 font-bold text-slate-950"
              >
                Cerrar
              </button>
            </div>
          </div>
        )}

        {isFormOpen && isAdmin && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
            <form
              onSubmit={handleSubmit}
              className="w-full max-w-2xl rounded-3xl border border-white/10 bg-slate-900 p-8 shadow-2xl"
            >
              <h2 className="text-2xl font-bold">
                {editingId ? "Editar post" : "Agregar nuevo post"}
              </h2>

              <div className="mt-6 grid gap-4">
                <input
                  value={form.titulo}
                  onChange={(event) =>
                    setForm({ ...form, titulo: event.target.value })
                  }
                  className="rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-white"
                  placeholder="Título"
                />

                <input
                  value={form.categoria}
                  onChange={(event) =>
                    setForm({ ...form, categoria: event.target.value })
                  }
                  className="rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-white"
                  placeholder="Categoría"
                />

                <textarea
                  value={form.contenido}
                  onChange={(event) =>
                    setForm({ ...form, contenido: event.target.value })
                  }
                  className="min-h-40 rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-white"
                  placeholder="Contenido"
                />

                {message && <p className="text-sm text-cyan-100">{message}</p>}

                <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={closeFormModal}
                    className="rounded-2xl border border-white/20 px-6 py-3 font-bold text-white transition hover:bg-white/10"
                  >
                    Salir
                  </button>

                  <button
                    disabled={saving}
                    className="rounded-2xl bg-green-500 px-6 py-3 font-bold text-white transition hover:bg-green-400 disabled:opacity-60"
                  >
                    {saving ? "Guardando..." : "Guardar"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        )}
      </section>
    </main>
  );
}
