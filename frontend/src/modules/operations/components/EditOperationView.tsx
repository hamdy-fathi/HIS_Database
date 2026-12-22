import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/PageHeader";
import { parseId } from "@/lib/form-data";
import { getDoctors } from "@/modules/doctors/api";
import { getOperationById } from "@/modules/operations/api";
import { OperationForm } from "@/modules/operations/components/OperationForm";
import { getOperationUrl } from "@/modules/operations/urls";

type EditOperationViewProps = {
  params: Promise<{ id: string }>;
};

export async function EditOperationView({ params }: EditOperationViewProps) {
  const operationId = parseId((await params).id);
  const operation = operationId ? await getOperationById(operationId) : null;
  if (!operation) notFound();

  const operationUrl = getOperationUrl(operation.id);
  return (
    <>
      <PageHeader backLink={{ href: operationUrl, label: "Back to the operation" }} title="Edit operation" />
      <OperationForm operation={operation} patient={operation.patient} doctors={await getDoctors()} cancelHref={operationUrl} />
    </>
  );
}
