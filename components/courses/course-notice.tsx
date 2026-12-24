import { Card } from "@/components/ui/card";

/** Shown instead of courses when there are none, or they could not be loaded. */
export function CourseNotice({ failed }: { failed: boolean }) {
  return (
    <Card role={failed ? "alert" : undefined}>
      <p className="text-muted">
        {failed
          ? "Courses could not be loaded right now. Please try again in a little while."
          : "New courses are coming soon. Contact us on WhatsApp to ask about classes."}
      </p>
    </Card>
  );
}
