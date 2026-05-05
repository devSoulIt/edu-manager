"use client";

import {
  ModalRoot,
  ModalBackdrop,
  ModalContainer,
  ModalDialog,
  ModalHeader,
  ModalHeading,
  ModalBody,
  ModalFooter,
  Button,
} from "@heroui/react";
import { Zap } from "lucide-react";
import { useRouter } from "next/navigation";

const PRO_FEATURES = ["Cursos ilimitados", "Alumnos ilimitados", "Exportar CSV"];

export function UpgradeModal({
  isOpen,
  onClose,
  reason,
}: {
  isOpen: boolean;
  onClose: () => void;
  reason?: string;
}) {
  const router = useRouter();

  return (
    <ModalRoot isOpen={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <ModalBackdrop isDismissable />
      <ModalContainer>
        <ModalDialog>
          <ModalHeader>
            <ModalHeading className="flex items-center gap-2">
              <Zap size={18} className="text-warning" />
              Función disponible en PRO
            </ModalHeading>
          </ModalHeader>
          <ModalBody className="space-y-3">
            <p className="text-sm text-foreground">
              {reason ?? "Esta función no está disponible en el plan gratuito."}
            </p>
            <div className="rounded-lg border border-primary/20 bg-primary/5 p-4 space-y-2">
              <p className="text-sm font-semibold text-foreground">Plan PRO — $5 USD/mes</p>
              {PRO_FEATURES.map((f) => (
                <p key={f} className="text-sm text-default-600 flex items-center gap-2">
                  <span className="text-success font-bold">✓</span>
                  {f}
                </p>
              ))}
            </div>
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" onPress={onClose}>
              Ahora no
            </Button>
            <Button
              variant="primary"
              onPress={() => {
                onClose();
                router.push("/precios");
              }}
            >
              Ver planes
            </Button>
          </ModalFooter>
        </ModalDialog>
      </ModalContainer>
    </ModalRoot>
  );
}
