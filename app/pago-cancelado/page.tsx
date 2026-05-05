import Link from "next/link";
import { XCircle } from "lucide-react";

export default function PagoCanceladoPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-6">
      <div className="text-center space-y-4 max-w-sm w-full">
        <div className="flex justify-center">
          <XCircle size={56} className="text-default-400" />
        </div>
        <h1 className="text-2xl font-bold text-foreground">Pago cancelado</h1>
        <p className="text-sm text-default-500">
          No se realizó ningún cargo. Podés volver a ver los planes cuando quieras.
        </p>
        <div className="pt-2">
          <Link
            href="/precios"
            className="inline-block px-6 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity"
          >
            Ver planes
          </Link>
        </div>
      </div>
    </div>
  );
}
