import Link from "next/link";
import { CheckCircle } from "lucide-react";

export default function PagoExitosoPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-6">
      <div className="text-center space-y-4 max-w-sm w-full">
        <div className="flex justify-center">
          <CheckCircle size={56} className="text-success" />
        </div>
        <h1 className="text-2xl font-bold text-foreground">¡Pago exitoso!</h1>
        <p className="text-sm text-default-500">
          Tu suscripción fue activada. Puede tomar unos segundos en reflejarse en tu cuenta.
        </p>
        <div className="pt-2">
          <Link
            href="/configuracion"
            className="inline-block px-6 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity"
          >
            Ver mi plan
          </Link>
        </div>
      </div>
    </div>
  );
}
