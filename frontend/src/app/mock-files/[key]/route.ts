import { getMockDatabase } from "@/mocks/database";
import { isMockMode } from "@/mocks/mode";
import { getCurrentUser } from "@/modules/auth/api";

type RouteProps = {
  params: Promise<{ key: string }>;
};

const notFound = () => new Response("Not found", { status: 404 });

// Serves uploaded photos and files in mock mode, as the API will: a doctor's photo is public,
// a patient's photo and files open only for staff and for that patient.
export async function GET(_request: Request, { params }: RouteProps) {
  const { key } = await params;
  if (!isMockMode) return notFound();

  const database = getMockDatabase();
  const stored = database.stored_files.get(key);
  if (!stored) return notFound();

  const file = database.patient_files.find((row) => row.file_path === key);
  const person = database.users.find((row) => row.photo_key === key);
  const patientId = file?.patient_id ?? (person?.role === "patient" ? person.id : null);
  if (patientId !== null) {
    const user = await getCurrentUser();
    const mayOpen = user && (user.role !== "patient" || user.id === patientId);
    if (!mayOpen) return notFound(); // not "forbidden": that would confirm the file exists
  }

  return new Response(stored.bytes, {
    headers: {
      "Content-Type": stored.mimeType,
      "Content-Disposition": `inline; filename*=UTF-8''${encodeURIComponent(file?.original_filename ?? key)}`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}
