"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button, Card, Chip, Form, Input, Link, Spinner } from "@heroui/react";
import { registerUser } from "@/actions/auth.actions";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres");
      return;
    }
    if (password !== confirmPassword) {
      setError("Las contraseñas no coinciden");
      return;
    }

    setIsPending(true);

    try {
      const result = await registerUser({ name, email, password });

      if (!result.success) {
        setError(result.error);
        return;
      }

      const signInResult = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (signInResult?.error) {
        setError("Cuenta creada, pero no se pudo iniciar sesión. Intentá desde /login.");
        return;
      }

      router.push("/dashboard");
    } catch {
      setError("Ocurrió un error. Intentá de nuevo.");
    } finally {
      setIsPending(false);
    }
  }

  return (
    <div className="w-full max-w-md px-4">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-foreground">EduManager</h1>
        <p className="text-sm text-default-500 mt-1">Plataforma de gestión escolar</p>
      </div>

      <Card>
        <Card.Header>
          <Card.Title>Crear cuenta</Card.Title>
          <Card.Description>Completá tus datos para comenzar</Card.Description>
        </Card.Header>

        <Card.Content className="space-y-4">
          {error && (
            <Chip color="danger" variant="soft" className="w-full justify-start">
              {error}
            </Chip>
          )}

          <Form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1 w-full">
              <label className="text-sm font-medium text-foreground" htmlFor="name">
                Nombre completo
              </label>
              <Input
                id="name"
                type="text"
                placeholder="María García"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                fullWidth
                autoComplete="name"
              />
            </div>

            <div className="space-y-1 w-full">
              <label className="text-sm font-medium text-foreground" htmlFor="email">
                Email
              </label>
              <Input
                id="email"
                type="email"
                placeholder="docente@escuela.edu.ar"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                fullWidth
                autoComplete="email"
              />
            </div>

            <div className="space-y-1 w-full">
              <label className="text-sm font-medium text-foreground" htmlFor="password">
                Contraseña
              </label>
              <Input
                id="password"
                type="password"
                placeholder="Mínimo 6 caracteres"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                fullWidth
                autoComplete="new-password"
              />
            </div>

            <div className="space-y-1 w-full">
              <label
                className="text-sm font-medium text-foreground"
                htmlFor="confirmPassword"
              >
                Confirmar contraseña
              </label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="Repetí tu contraseña"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                fullWidth
                autoComplete="new-password"
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              fullWidth
              isDisabled={isPending}
              className="mt-2"
            >
              {isPending ? (
                <span className="flex items-center gap-2">
                  <Spinner size="sm" />
                  Creando cuenta...
                </span>
              ) : (
                "Registrarse"
              )}
            </Button>
          </Form>
        </Card.Content>

        <Card.Footer className="justify-center">
          <span className="text-sm text-default-500">
            ¿Ya tenés cuenta?{" "}
            <Link href="/login" className="text-sm font-medium">
              Ingresá
            </Link>
          </span>
        </Card.Footer>
      </Card>
    </div>
  );
}
