"use client";

import { useState, useEffect } from "react";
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
  Input,
  Spinner,
} from "@heroui/react";
import { createStudent, updateStudent } from "@/actions/student.actions";
import type { SerializableStudent } from "@/types";

interface StudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  courseId: string;
  student?: SerializableStudent;
}

interface FormErrors {
  firstName?: string;
  lastName?: string;
}

export function StudentModal({
  isOpen,
  onClose,
  onSuccess,
  courseId,
  student,
}: StudentModalProps) {
  const isEdit = !!student;

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [dni, setDni] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setFirstName(student?.firstName ?? "");
      setLastName(student?.lastName ?? "");
      setDni(student?.dni ?? "");
      setErrors({});
      setServerError(null);
    }
  }, [isOpen, student]);

  function validate(): boolean {
    const newErrors: FormErrors = {};
    if (!firstName.trim()) newErrors.firstName = "Campo requerido";
    if (!lastName.trim()) newErrors.lastName = "Campo requerido";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit() {
    if (!validate()) return;
    setLoading(true);
    setServerError(null);

    const result = isEdit
      ? await updateStudent(student!.id, { firstName, lastName, dni: dni || undefined })
      : await createStudent({ firstName, lastName, dni: dni || undefined, courseId });

    setLoading(false);

    if (!result.success) {
      setServerError(result.error);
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
            <ModalHeading>{isEdit ? "Editar alumno" : "Nuevo alumno"}</ModalHeading>
          </ModalHeader>
          <ModalBody className="space-y-4">
            <div className="space-y-1">
              <label className="text-sm font-medium text-foreground" htmlFor="lastName">
                Apellido
              </label>
              <Input
                id="lastName"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="García"
                fullWidth
                autoFocus
              />
              {errors.lastName && (
                <p className="text-xs text-danger">{errors.lastName}</p>
              )}
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-foreground" htmlFor="firstName">
                Nombre
              </label>
              <Input
                id="firstName"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="Juan"
                fullWidth
              />
              {errors.firstName && (
                <p className="text-xs text-danger">{errors.firstName}</p>
              )}
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-foreground" htmlFor="dni">
                DNI <span className="text-default-400 font-normal">(opcional)</span>
              </label>
              <Input
                id="dni"
                value={dni}
                onChange={(e) => setDni(e.target.value)}
                placeholder="12345678"
                fullWidth
              />
            </div>
            {serverError && (
              <p className="text-sm text-danger">{serverError}</p>
            )}
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" onPress={onClose} isDisabled={loading}>
              Cancelar
            </Button>
            <Button variant="primary" onPress={handleSubmit} isDisabled={loading}>
              {loading ? (
                <span className="flex items-center gap-2">
                  <Spinner size="sm" />
                  Guardando...
                </span>
              ) : isEdit ? (
                "Guardar cambios"
              ) : (
                "Crear alumno"
              )}
            </Button>
          </ModalFooter>
        </ModalDialog>
      </ModalContainer>
    </ModalRoot>
  );
}
