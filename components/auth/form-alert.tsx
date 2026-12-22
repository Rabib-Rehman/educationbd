export function FormAlert({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p
      role="alert"
      className="rounded-control bg-danger-100 px-4 py-3 text-sm font-medium text-danger-600"
    >
      {message}
    </p>
  );
}
