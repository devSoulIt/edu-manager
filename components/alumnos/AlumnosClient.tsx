"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Card,
  Chip,
  Button,
  Input,
  Pagination,
  TableRoot,
  TableContent,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
} from "@heroui/react";
import { Search, Plus, Upload, Pencil, Trash2, ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useCourse } from "@/components/context/CourseContext";
import { getStudentsByCourse } from "@/actions/student.actions";
import { StudentModal } from "@/components/alumnos/StudentModal";
import { DeleteStudentModal } from "@/components/alumnos/DeleteStudentModal";
import { CSVImportModal } from "@/components/alumnos/CSVImportModal";
import type { SerializableStudent } from "@/types";

const PAGE_SIZE = 10;

type ModalState = "create" | "edit" | "delete" | "csv" | null;

function getStatusChip(avg: number | null) {
  if (avg === null)
    return <Chip variant="soft" size="sm">Sin datos</Chip>;
  if (avg < 4)
    return <Chip color="danger" variant="soft" size="sm">Crítico</Chip>;
  if (avg <= 6)
    return <Chip color="warning" variant="soft" size="sm">Atención</Chip>;
  return <Chip color="success" variant="soft" size="sm">Regular</Chip>;
}

function SimplePagination({
  page,
  totalPages,
  onChange,
}: {
  page: number;
  totalPages: number;
  onChange: (p: number) => void;
}) {
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <Pagination>
      <Pagination.Content>
        <Pagination.Item>
          <Pagination.Previous
            onPress={() => onChange(Math.max(1, page - 1))}
            isDisabled={page === 1}
          >
            <ChevronLeft size={16} />
          </Pagination.Previous>
        </Pagination.Item>
        {pages.map((p) => (
          <Pagination.Item key={p}>
            <Pagination.Link isActive={page === p} onPress={() => onChange(p)}>
              {p}
            </Pagination.Link>
          </Pagination.Item>
        ))}
        <Pagination.Item>
          <Pagination.Next
            onPress={() => onChange(Math.min(totalPages, page + 1))}
            isDisabled={page === totalPages}
          >
            <ChevronRight size={16} />
          </Pagination.Next>
        </Pagination.Item>
      </Pagination.Content>
    </Pagination>
  );
}

export function AlumnosClient() {
  const { selectedCourseId } = useCourse();

  const [students, setStudents] = useState<SerializableStudent[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState<ModalState>(null);
  const [selectedStudent, setSelectedStudent] = useState<SerializableStudent | null>(null);

  const fetchStudents = useCallback(async () => {
    if (!selectedCourseId) {
      setStudents([]);
      return;
    }
    setLoading(true);
    const data = await getStudentsByCourse(selectedCourseId);
    setStudents(data);
    setLoading(false);
    setPage(1);
  }, [selectedCourseId]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  const filtered = students.filter((s) => {
    const q = searchQuery.toLowerCase();
    return (
      s.lastName.toLowerCase().includes(q) ||
      s.firstName.toLowerCase().includes(q) ||
      (s.dni ?? "").toLowerCase().includes(q)
    );
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function openCreate() {
    setSelectedStudent(null);
    setModal("create");
  }

  function openEdit(student: SerializableStudent) {
    setSelectedStudent(student);
    setModal("edit");
  }

  function openDelete(student: SerializableStudent) {
    setSelectedStudent(student);
    setModal("delete");
  }

  function closeModal() {
    setModal(null);
    setSelectedStudent(null);
  }

  function handleSuccess() {
    fetchStudents();
  }

  if (!selectedCourseId) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-default-500 text-sm">
          Seleccioná un curso para ver los alumnos.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-4">
        {/* Encabezado */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Alumnos</h2>
            <p className="text-sm text-default-500 mt-0.5">
              {students.length} alumno{students.length !== 1 ? "s" : ""} en este curso
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onPress={() => setModal("csv")}
            >
              <Upload size={16} className="mr-1" />
              Importar CSV
            </Button>
            <Button
              variant="primary"
              size="sm"
              onPress={openCreate}
            >
              <Plus size={16} className="mr-1" />
              Nuevo alumno
            </Button>
          </div>
        </div>

        {/* Buscador */}
        <div className="relative max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-default-400 pointer-events-none" />
          <Input
            placeholder="Buscar por apellido, nombre o DNI..."
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
            className="pl-9"
            fullWidth
          />
        </div>

        {/* Tabla */}
        <Card>
          <Card.Content className="p-0">
            {loading ? (
              <div className="flex items-center justify-center h-40">
                <p className="text-sm text-default-500">Cargando...</p>
              </div>
            ) : filtered.length === 0 ? (
              <div className="flex items-center justify-center h-40">
                <p className="text-sm text-default-500">
                  {searchQuery
                    ? "No hay resultados para la búsqueda."
                    : "No hay alumnos en este curso."}
                </p>
              </div>
            ) : (
              <TableRoot aria-label="Listado de alumnos">
                <TableContent>
                  <TableHeader>
                    <TableColumn className="w-10">#</TableColumn>
                    <TableColumn>Apellido</TableColumn>
                    <TableColumn>Nombre</TableColumn>
                    <TableColumn>DNI</TableColumn>
                    <TableColumn>Promedio</TableColumn>
                    <TableColumn>Asistencia</TableColumn>
                    <TableColumn>Estado</TableColumn>
                    <TableColumn className="w-20">Acciones</TableColumn>
                  </TableHeader>
                  <TableBody>
                    {paginated.map((student, idx) => (
                      <TableRow key={student.id}>
                        <TableCell className="text-sm text-default-500">
                          {(page - 1) * PAGE_SIZE + idx + 1}
                        </TableCell>
                        <TableCell className="font-medium text-sm">
                          <Link
                            href={`/alumnos/${student.id}`}
                            className="hover:text-primary transition-colors"
                          >
                            {student.lastName}
                          </Link>
                        </TableCell>
                        <TableCell className="text-sm">{student.firstName}</TableCell>
                        <TableCell className="text-sm text-default-500">
                          {student.dni ?? "—"}
                        </TableCell>
                        <TableCell className="text-sm">
                          {student.avgScore !== null
                            ? student.avgScore.toFixed(1)
                            : "—"}
                        </TableCell>
                        <TableCell className="text-sm">
                          {student.attendancePct !== null
                            ? `${student.attendancePct}%`
                            : "—"}
                        </TableCell>
                        <TableCell>{getStatusChip(student.avgScore)}</TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <button
                              onClick={() => openEdit(student)}
                              className="p-1.5 rounded-lg text-default-500 hover:text-foreground hover:bg-default-100 transition-colors"
                              aria-label="Editar"
                            >
                              <Pencil size={15} />
                            </button>
                            <button
                              onClick={() => openDelete(student)}
                              className="p-1.5 rounded-lg text-default-500 hover:text-danger hover:bg-danger/10 transition-colors"
                              aria-label="Eliminar"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </TableContent>
              </TableRoot>
            )}
          </Card.Content>
        </Card>

        {/* Paginación */}
        {totalPages > 1 && (
          <div className="flex justify-center">
            <SimplePagination
              page={page}
              totalPages={totalPages}
              onChange={setPage}
            />
          </div>
        )}
      </div>

      {/* Modales */}
      <StudentModal
        isOpen={modal === "create" || modal === "edit"}
        onClose={closeModal}
        onSuccess={handleSuccess}
        courseId={selectedCourseId}
        student={modal === "edit" ? selectedStudent ?? undefined : undefined}
      />
      <DeleteStudentModal
        isOpen={modal === "delete"}
        onClose={closeModal}
        onSuccess={handleSuccess}
        student={selectedStudent}
      />
      <CSVImportModal
        isOpen={modal === "csv"}
        onClose={closeModal}
        onSuccess={handleSuccess}
        courseId={selectedCourseId}
      />
    </>
  );
}
