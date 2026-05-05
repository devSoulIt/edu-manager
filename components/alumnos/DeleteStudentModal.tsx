"use client";

import { useState } from "react";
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
  Spinner,
} from "@heroui/react";
import { deleteStudent } from "@/actions/student.actions";
import type { SerializableStudent } from "@/types";

interface DeleteStudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  student: SerializableStudent | null;
}

export function DeleteStudentModal({
  isOpen,
  onClose,
  onSuccess,
  student,
}: DeleteStudentModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    if (!student) return;
    setLoading(true);
    setError(null);

    const result = await deleteStudent(student.id);
    setLoading(false);

    if (!result.success) {
      setError(result.error);
      return;
    }

    onSuccess();
    onClose();
  }

  return (
    <ModalRoot isOpen={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <ModalBackdrop isDismissable />
      <ModalContainer>
        <ModalDialog>
          <ModalHeader>
            <ModalHeading>Eliminar alumno</ModalHeading>
          </ModalHeader>
          <ModalBody>
            <p className="text-sm text-default-600">
              ¿Estás seguro que querés eliminar a{" "}
              <span className="font-semibold text-foreground">
                {student?.lastName}, {student?.firstName}
              </span>
              ? Esta acción eliminará también sus notas, asistencia y seguimiento.
            </p>
            {error && <p className="text-sm text-danger mt-2">{error}</p>}
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" onPress={onClose} isDisabled={loading}>
              Cancelar
            </Button>
            <Button variant="danger" onPress={handleDelete} isDisabled={loading}>
              {loading ? (
                <span className="flex items-center gap-2">
                  <Spinner size="sm" />
                  Eliminando...
                </span>
              ) : (
                "Eliminar"
              )}
            </Button>
          </ModalFooter>
        </ModalDialog>
      </ModalContainer>
    </ModalRoot>
  );
}
