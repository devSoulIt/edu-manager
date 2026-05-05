"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button, Card, Chip, Form, Input, Link, Spinner } from "@heroui/react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setIsPending(true);

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("Email o contraseña incorrectos");
      } else {
        router.push("/dashboard");
      }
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
          <Card.Title>Iniciar sesión</Card.Title>
          <Card.Description>Ingresá tus credenciales para continuar</Card.Description>
        </Card.Header>

        <Card.Content className="space-y-4">
          {error && (
            <Chip color="danger" variant="soft" className="w-full justify-start">
              {error}
            </Chip>
          )}

          <Form onSubmit={handleSubmit} className="space-y-4">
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
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                fullWidth
                autoComplete="current-password"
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
                  Ingresando...
                </span>
              ) : (
                "Ingresar"
              )}
            </Button>
          </Form>
        </Card.Content>

        <Card.Footer className="justify-center">
          <span className="text-sm text-default-500">
            ¿No tenés cuenta?{" "}
            <Link href="/register" className="text-sm font-medium">
              Registrate
            </Link>
          </span>
        </Card.Footer>
      </Card>
    </div >
  );
}
