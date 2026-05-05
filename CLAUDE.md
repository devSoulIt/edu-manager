# EduManager — Contexto del proyecto

## Stack
Next.js 14, TypeScript, Prisma, PostgreSQL, NextAuth v5,
Tailwind, hero-ui, Stripe, Resend

## Codigo
Codigo legible, bien estructurado y modular.
Facil de entender y mantener.
Usar best practices y patrones de diseño.

## Convenciones
- Server Actions en archivos actions/*.ts
- Componentes UI en components/ui/
- Tipos en types/index.ts
- Variables de entorno en .env.local

## Base de datos
PostgreSQL via Supabase. Conexión en lib/prisma.ts

## Idioma
Comentarios y mensajes de UI en español (Argentina)

## Patrones ya establecidos en el proyecto

### Server Action (usar siempre este patrón)
```ts
"use server"
import { prisma } from "@/lib/prisma"
import { revalidatePath } from "next/cache"

export async function createStudent(data: CreateStudentInput) {
  const student = await prisma.student.create({ data })
  revalidatePath("/alumnos")
  return student
}
```

### Componente con HeroUI (usar siempre este patrón)
```tsx
import { Button, Card, CardBody } from "@heroui/react"
// Sin default export de HeroUI directo, siempre named imports
```

### Manejo de errores (patrón unificado)
```ts
try { ... } catch (e) {
  return { error: "Mensaje en español" }
}
```

## Estado actual

- **Módulos completos:** Alumnos, Notas, Asistencia, Calendario
- **Módulos pendientes (stub `return null`):** Seguimiento, Configuración
- **Server Actions existentes:** `attendance.actions.ts`, `event.actions.ts`, `grade.actions.ts` (upsertGrade stub), `course.actions.ts` (createCourse stub)
- **Componentes creados:** `AsistenciaClient.tsx`, `CalendarioClient.tsx`; los de Alumnos y Notas ya existían
- **lib/resend.ts:** cliente Resend nullable (null si no hay `RESEND_API_KEY`)
- **Tipos en types/index.ts:** `AttendanceDayRecord`, `MonthlyAttendanceData`, `MonthlyAttendanceRow`, `SerializableEvent` agregados
- **Fechas:** todas almacenadas en UTC midnight (`T00:00:00.000Z`); extraer día con `getUTCDate()`
- **HeroUI v3:** no existe `Select` ni `Textarea` como componentes — usar `<select>` y `<textarea>` nativos con `FIELD_CLASS`
- **Stripe:** inicializado en `lib/stripe.ts` pero sin flujo de pago implementado
- **Resend emails programados:** `scheduledAt: reminderDate.toISOString()` en `resend.emails.send()`