"use client";

import { useState, useRef } from "react";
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
  TableRoot,
  TableContent,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
} from "@heroui/react";
import { Upload, CheckCircle } from "lucide-react";
import { importStudentsFromCSV } from "@/actions/student.actions";
import type { CSVStudentRow } from "@/types";

interface CSVImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  courseId: string;
}

type Step = "upload" | "preview" | "result";

function parseCSV(text: string): CSVStudentRow[] {
  const lines = text.trim().split(/\r?\n/).filter(Boolean);
  const first = lines[0]?.toLowerCase() ?? "";
  const dataLines =
    first.includes("apellido") || first.includes("nombre")
      ? lines.slice(1)
      : lines;

  return dataLines
    .map((line) => {
      const parts = line.split(",").map((s) => s.trim());
      const [last = "", first = "", dni] = parts;
      return { lastName: last, firstName: first, dni: dni || undefined };
    })
    .filter((r) => r.lastName && r.firstName);
}

export function CSVImportModal({
  isOpen,
  onClose,
  onSuccess,
  courseId,
}: CSVImportModalProps) {
  const [step, setStep] = useState<Step>("upload");
  const [rows, setRows] = useState<CSVStudentRow[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [result, setResult] = useState<{ imported: number; skipped: number } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  function reset() {
    setStep("upload");
    setRows([]);
    setIsDragging(false);
    setParseError(null);
    setServerError(null);
    setResult(null);
  }

  function handleClose() {
    reset();
    onClose();
  }

  function processFile(file: File) {
    if (!file.name.endsWith(".csv")) {
      setParseError("Solo se aceptan archivos .csv");
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const parsed = parseCSV(text);
      if (parsed.length === 0) {
        setParseError("No se encontraron filas válidas en el archivo.");
        return;
      }
      setParseError(null);
      setRows(parsed);
      setStep("preview");
    };
    reader.readAsText(file);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  }

  function handleFileInput(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) processFile(file);
    e.target.value = "";
  }

  async function handleImport() {
    setLoading(true);
    setServerError(null);
    const res = await importStudentsFromCSV(rows, courseId);
    setLoading(false);

    if (!res.success) {
      setServerError(res.error);
      return;
    }

    setResult(res.data);
    setStep("result");
    onSuccess();
  }

  return (
    <ModalRoot isOpen={isOpen} onOpenChange={(open) => { if (!open) handleClose(); }}>
      <ModalBackdrop isDismissable />
      <ModalContainer>
        <ModalDialog>
          <ModalHeader>
            <ModalHeading>Importar alumnos desde CSV</ModalHeading>
          </ModalHeader>
          <ModalBody>
            {step === "upload" && (
              <div className="space-y-3">
                <div
                  onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  onClick={() => inputRef.current?.click()}
                  className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer ${
                    isDragging
                      ? "border-primary bg-primary/5"
                      : "border-default-300 hover:border-default-400"
                  }`}
                >
                  <Upload size={32} className="mx-auto mb-2 text-default-400" />
                  <p className="text-sm text-default-600">Arrastrá un archivo CSV acá</p>
                  <p className="text-xs text-default-400 mt-1">o hacé click para seleccionar</p>
                  <input
                    ref={inputRef}
                    type="file"
                    accept=".csv"
                    className="hidden"
                    onChange={handleFileInput}
                  />
                </div>
                <p className="text-xs text-default-400 text-center">
                  Formato: <code className="text-default-600">apellido,nombre,dni</code> (dni opcional)
                </p>
                {parseError && (
                  <p className="text-sm text-danger text-center">{parseError}</p>
                )}
              </div>
            )}

            {step === "preview" && (
              <div className="space-y-3">
                <p className="text-sm text-default-600">
                  Se encontraron{" "}
                  <span className="font-semibold text-foreground">{rows.length}</span>{" "}
                  alumnos para importar.
                </p>
                <div className="max-h-64 overflow-y-auto rounded-lg border border-default-200">
                  <TableRoot aria-label="Vista previa CSV">
                    <TableContent>
                      <TableHeader>
                        <TableColumn>Apellido</TableColumn>
                        <TableColumn>Nombre</TableColumn>
                        <TableColumn>DNI</TableColumn>
                      </TableHeader>
                      <TableBody>
                        {rows.slice(0, 50).map((row, i) => (
                          <TableRow key={i}>
                            <TableCell className="text-sm">{row.lastName}</TableCell>
                            <TableCell className="text-sm">{row.firstName}</TableCell>
                            <TableCell className="text-sm text-default-500">
                              {row.dni ?? "—"}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </TableContent>
                  </TableRoot>
                </div>
                {rows.length > 50 && (
                  <p className="text-xs text-default-400 text-center">
                    Mostrando 50 de {rows.length} filas
                  </p>
                )}
                {serverError && (
                  <p className="text-sm text-danger">{serverError}</p>
                )}
              </div>
            )}

            {step === "result" && result && (
              <div className="text-center py-4 space-y-2">
                <CheckCircle size={40} className="mx-auto text-success" />
                <p className="text-base font-semibold text-foreground">
                  Importación completada
                </p>
                <p className="text-sm text-default-600">
                  <span className="font-semibold text-success">{result.imported}</span>{" "}
                  alumnos importados
                  {result.skipped > 0 && (
                    <>,{" "}
                      <span className="font-semibold text-warning">{result.skipped}</span>{" "}
                      duplicados omitidos
                    </>
                  )}
                </p>
              </div>
            )}
          </ModalBody>
          <ModalFooter>
            {step === "upload" && (
              <Button variant="ghost" onPress={handleClose}>
                Cancelar
              </Button>
            )}
            {step === "preview" && (
              <>
                <Button variant="ghost" onPress={() => setStep("upload")} isDisabled={loading}>
                  Atrás
                </Button>
                <Button variant="primary" onPress={handleImport} isDisabled={loading}>
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <Spinner size="sm" />
                      Importando...
                    </span>
                  ) : (
                    `Importar ${rows.length} alumnos`
                  )}
                </Button>
              </>
            )}
            {step === "result" && (
              <Button variant="primary" onPress={handleClose}>
                Cerrar
              </Button>
            )}
          </ModalFooter>
        </ModalDialog>
      </ModalContainer>
    </ModalRoot>
  );
}
